import { EntityStatus, PrismaClient } from "@prisma/client";

import { parseCsvContent } from "./csv-parser";
import { calculateDataQualityScore } from "./data-quality";
import { normalizeImportRow } from "./normalization";
import { CatalogImportRepository } from "./repository";
import { ImportOptions, ImportSummary, RowIssue } from "./types";
import { validateCsvHeaders, validateNormalizedRow } from "./validation";

function buildSummary(): ImportSummary {
  return {
    totalRowsProcessed: 0,
    importedCount: 0,
    updatedCount: 0,
    incompleteCount: 0,
    hiddenCount: 0,
    skippedCount: 0,
    brandCount: { created: 0, updated: 0 },
    merchantCount: { created: 0, updated: 0 },
    productMerchantCount: { created: 0, updated: 0 },
    rowValidationErrors: [],
    rowWarnings: [],
  };
}

function pushIssue(target: RowIssue[], rowNumber: number, slug: string | null, messages: string[]): void {
  if (messages.length === 0) {
    return;
  }

  target.push({ rowNumber, slug, messages });
}

export async function importCatalogFromCsv(
  csvContent: string,
  prisma: PrismaClient | null,
  options: ImportOptions = {},
): Promise<ImportSummary> {
  const parsed = parseCsvContent(csvContent);
  const missingHeaders = validateCsvHeaders(parsed.headers);

  if (missingHeaders.length > 0) {
    throw new Error(`Missing required CSV columns: ${missingHeaders.join(", ")}`);
  }

  const summary = buildSummary();
  const dryRunCreatedProducts = new Set<string>();

  for (let index = 0; index < parsed.rows.length; index += 1) {
    const rowNumber = index + 2;
    const normalized = normalizeImportRow(parsed.rows[index], rowNumber);
    const validation = validateNormalizedRow(normalized);

    summary.totalRowsProcessed += 1;

    pushIssue(summary.rowValidationErrors, rowNumber, normalized.slug, validation.validationErrors);
    pushIssue(summary.rowWarnings, rowNumber, normalized.slug, validation.warnings);

    if (validation.blockingErrors.length > 0) {
      summary.skippedCount += 1;
      pushIssue(summary.rowValidationErrors, rowNumber, normalized.slug, validation.blockingErrors);
      continue;
    }

    normalized.product.status = validation.effectiveStatus;

    if (validation.incomplete) {
      summary.incompleteCount += 1;
    }

    normalized.product.data_quality_score = calculateDataQualityScore(normalized);

    if (normalized.product.data_quality_score < 45) {
      pushIssue(summary.rowWarnings, rowNumber, normalized.slug, [
        `Low data_quality_score (${normalized.product.data_quality_score}).`,
      ]);
    }

    if (normalized.product.status === EntityStatus.INACTIVE || normalized.product.status === EntityStatus.ARCHIVED) {
      summary.hiddenCount += 1;
    }

    if (options.dryRun) {
      if (dryRunCreatedProducts.has(normalized.product.slug)) {
        summary.updatedCount += 1;
      } else {
        dryRunCreatedProducts.add(normalized.product.slug);
        summary.importedCount += 1;
      }
      continue;
    }

    if (!prisma) {
      throw new Error("Prisma client is required when dryRun is false.");
    }

    try {
      await prisma.$transaction(async (tx) => {
        const repository = new CatalogImportRepository(tx);

        const brandResult = await repository.upsertBrand(normalized.brand!);
        if (brandResult.created) {
          summary.brandCount.created += 1;
        } else {
          summary.brandCount.updated += 1;
        }

        const productResult = await repository.upsertProduct(normalized.product, brandResult.id);
        if (productResult.created) {
          summary.importedCount += 1;
        } else {
          summary.updatedCount += 1;
        }

        if (normalized.merchant) {
          const merchantResult = await repository.upsertMerchant(normalized.merchant);
          if (merchantResult.created) {
            summary.merchantCount.created += 1;
          } else {
            summary.merchantCount.updated += 1;
          }

          if (normalized.productMerchant) {
            const productMerchantResult = await repository.upsertProductMerchant(
              productResult.id,
              merchantResult.id,
              normalized.productMerchant,
            );

            if (productMerchantResult.created) {
              summary.productMerchantCount.created += 1;
            } else {
              summary.productMerchantCount.updated += 1;
            }
          }
        }
      });
    } catch (error) {
      summary.skippedCount += 1;
      const message = error instanceof Error ? error.message : "Unknown persistence error.";
      pushIssue(summary.rowValidationErrors, rowNumber, normalized.slug, [
        `Database error while importing row: ${message}`,
      ]);
    }
  }

  return summary;
}

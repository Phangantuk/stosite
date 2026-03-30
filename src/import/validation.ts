import { EntityStatus } from "@prisma/client";

import { NormalizedImportRow, RowValidationResult } from "./types";

export const REQUIRED_HEADER_ALIASES: Array<{ name: string; aliases: string[] }> = [
  { name: "slug", aliases: ["slug", "product_slug"] },
  { name: "product_name", aliases: ["product_name"] },
  { name: "brand", aliases: ["brand", "brand_name"] },
  { name: "primary_type", aliases: ["primary_type"] },
];

export function validateCsvHeaders(headers: string[]): string[] {
  const normalizedHeaders = headers.map((header) => header.trim().toLowerCase());
  const missing: string[] = [];

  for (const requirement of REQUIRED_HEADER_ALIASES) {
    const present = requirement.aliases.some((alias) => normalizedHeaders.includes(alias.toLowerCase()));
    if (!present) {
      missing.push(requirement.name);
    }
  }

  return missing;
}

function hasText(value: string | null): boolean {
  return Boolean(value && value.trim().length > 0);
}

export function validateNormalizedRow(row: NormalizedImportRow): RowValidationResult {
  const blockingErrors: string[] = [];
  const validationErrors: string[] = [];
  const warnings: string[] = [];

  if (!row.slug) {
    blockingErrors.push("Missing slug.");
  }

  if (!row.brand) {
    blockingErrors.push("Missing brand or brand_name.");
  }

  if (row.product.price_min !== null && row.product.price_max !== null && row.product.price_min > row.product.price_max) {
    warnings.push("price_min is greater than price_max.");
  }

  if (row.merchant && !row.productMerchant && !hasText(row.product.affiliate_url_primary)) {
    warnings.push("Merchant provided but no merchant_product_url or product affiliate URL available.");
  }

  const activeRequiredMissing: string[] = [];

  if (!hasText(row.slug)) activeRequiredMissing.push("slug");
  if (!hasText(row.product.product_name)) activeRequiredMissing.push("product_name");
  if (!row.brand) activeRequiredMissing.push("brand");
  if (!hasText(row.product.primary_type)) activeRequiredMissing.push("primary_type");
  if (!hasText(row.product.primary_use_case)) activeRequiredMissing.push("primary_use_case");
  if (!hasText(row.product.material_primary)) activeRequiredMissing.push("material_primary");
  if (row.product.sleeper_capacity === null) activeRequiredMissing.push("sleeper_capacity");
  if (row.product.max_weight_capacity_kg === null) activeRequiredMissing.push("max_weight_capacity_kg");
  if (!hasText(row.product.image_url_primary)) activeRequiredMissing.push("image_url_primary");
  if (!hasText(row.product.short_verdict)) activeRequiredMissing.push("short_verdict");

  const hasMerchantOrAffiliate =
    hasText(row.product.affiliate_url_primary) || Boolean(row.productMerchant && hasText(row.productMerchant.merchant_product_url));

  if (!hasMerchantOrAffiliate) {
    activeRequiredMissing.push("merchant_product_url_or_affiliate_url_primary");
  }

  let incomplete = false;
  let effectiveStatus = row.product.status;

  if (row.product.status === EntityStatus.ACTIVE && activeRequiredMissing.length > 0) {
    incomplete = true;
    effectiveStatus = EntityStatus.DRAFT;
    validationErrors.push(`Product marked incomplete due to missing active requirements: ${activeRequiredMissing.join(", ")}.`);
  }

  if (row.product.status !== EntityStatus.ACTIVE && activeRequiredMissing.length > 0) {
    warnings.push(`Non-active product missing active requirements: ${activeRequiredMissing.join(", ")}.`);
  }

  return {
    blockingErrors,
    validationErrors,
    warnings,
    incomplete,
    effectiveStatus,
  };
}

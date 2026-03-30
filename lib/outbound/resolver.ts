import { AvailabilityStatus, EntityStatus } from "@prisma/client";

import { resolveOutboundUrl, toSafeOutboundUrl } from "../products/outbound";
import { getPrismaClient } from "../server/prisma";

interface OutboundProductMerchantRecord {
  merchantId: string;
  merchantSlug: string;
  merchantStatus: EntityStatus;
  isPrimary: boolean;
  availabilityStatus: AvailabilityStatus;
  affiliateUrl: string | null;
  merchantProductUrl: string | null;
}

interface OutboundProductRecord {
  productId: string;
  productSlug: string;
  productStatus: EntityStatus;
  affiliateUrlPrimary: string | null;
  merchants: OutboundProductMerchantRecord[];
}

export type OutboundResolutionReason = "primary_merchant" | "best_merchant" | "requested_merchant" | "product_affiliate";
export type OutboundResolutionFailure = "not_found" | "non_public" | "merchant_not_found" | "missing_target";

export interface OutboundResolvedTarget {
  productId: string;
  productSlug: string;
  merchantId: string | null;
  merchantSlug: string | null;
  targetUrl: string;
  reason: OutboundResolutionReason;
}

export type OutboundResolutionResult =
  | {
      ok: true;
      target: OutboundResolvedTarget;
    }
  | {
      ok: false;
      failure: OutboundResolutionFailure;
    };

function availabilityRank(status: AvailabilityStatus): number {
  if (status === AvailabilityStatus.IN_STOCK) return 0;
  if (status === AvailabilityStatus.PREORDER) return 1;
  if (status === AvailabilityStatus.UNKNOWN) return 2;
  if (status === AvailabilityStatus.OUT_OF_STOCK) return 3;
  return 4;
}

function resolveMerchantTarget(
  product: OutboundProductRecord,
  merchant: OutboundProductMerchantRecord,
  reason: OutboundResolutionReason,
): OutboundResolvedTarget | null {
  const targetUrl = resolveOutboundUrl({
    merchantAffiliateUrl: merchant.affiliateUrl,
    merchantProductUrl: merchant.merchantProductUrl,
  });

  if (!targetUrl) {
    return null;
  }

  return {
    productId: product.productId,
    productSlug: product.productSlug,
    merchantId: merchant.merchantId,
    merchantSlug: merchant.merchantSlug,
    targetUrl,
    reason,
  };
}

function sortCandidateMerchants(merchants: OutboundProductMerchantRecord[]): OutboundProductMerchantRecord[] {
  return [...merchants].sort((a, b) => {
    if (a.isPrimary !== b.isPrimary) return a.isPrimary ? -1 : 1;

    const availabilityDiff = availabilityRank(a.availabilityStatus) - availabilityRank(b.availabilityStatus);
    if (availabilityDiff !== 0) return availabilityDiff;

    const aAffiliate = toSafeOutboundUrl(a.affiliateUrl) ? 1 : 0;
    const bAffiliate = toSafeOutboundUrl(b.affiliateUrl) ? 1 : 0;
    if (aAffiliate !== bAffiliate) return bAffiliate - aAffiliate;

    return a.merchantSlug.localeCompare(b.merchantSlug);
  });
}

export function resolveOutboundFromRecord(input: {
  product: OutboundProductRecord | null;
  merchantSlug?: string;
}): OutboundResolutionResult {
  if (!input.product) {
    return { ok: false, failure: "not_found" };
  }

  const product = input.product;

  if (product.productStatus !== EntityStatus.ACTIVE) {
    return { ok: false, failure: "non_public" };
  }

  const activeMerchants = product.merchants.filter((merchant) => merchant.merchantStatus === EntityStatus.ACTIVE);

  if (input.merchantSlug) {
    const requested = activeMerchants.find((merchant) => merchant.merchantSlug === input.merchantSlug);
    if (!requested) {
      return { ok: false, failure: "merchant_not_found" };
    }

    const resolvedRequested = resolveMerchantTarget(product, requested, "requested_merchant");
    if (!resolvedRequested) {
      return { ok: false, failure: "missing_target" };
    }

    return { ok: true, target: resolvedRequested };
  }

  const sorted = sortCandidateMerchants(activeMerchants);
  const primary = sorted.find((merchant) => merchant.isPrimary);
  if (primary) {
    const resolvedPrimary = resolveMerchantTarget(product, primary, "primary_merchant");
    if (resolvedPrimary) {
      return { ok: true, target: resolvedPrimary };
    }
  }

  for (const merchant of sorted) {
    const resolved = resolveMerchantTarget(product, merchant, "best_merchant");
    if (resolved) {
      return { ok: true, target: resolved };
    }
  }

  const productAffiliateUrl = toSafeOutboundUrl(product.affiliateUrlPrimary);
  if (productAffiliateUrl) {
    return {
      ok: true,
      target: {
        productId: product.productId,
        productSlug: product.productSlug,
        merchantId: null,
        merchantSlug: null,
        targetUrl: productAffiliateUrl,
        reason: "product_affiliate",
      },
    };
  }

  return { ok: false, failure: "missing_target" };
}

export async function resolveOutboundTarget(input: {
  productSlug: string;
  merchantSlug?: string;
}): Promise<OutboundResolutionResult> {
  if (!process.env.DATABASE_URL) {
    return { ok: false, failure: "not_found" };
  }

  const prisma = getPrismaClient();

  const product = await prisma.product.findUnique({
    where: { slug: input.productSlug },
    select: {
      id: true,
      slug: true,
      status: true,
      affiliate_url_primary: true,
      product_merchants: {
        select: {
          merchant_id: true,
          is_primary: true,
          availability_status: true,
          affiliate_url: true,
          merchant_product_url: true,
          merchant: {
            select: {
              slug: true,
              status: true,
            },
          },
        },
      },
    },
  });

  const record: OutboundProductRecord | null = product
    ? {
        productId: product.id,
        productSlug: product.slug,
        productStatus: product.status,
        affiliateUrlPrimary: product.affiliate_url_primary,
        merchants: product.product_merchants.map((row) => ({
          merchantId: row.merchant_id,
          merchantSlug: row.merchant.slug,
          merchantStatus: row.merchant.status,
          isPrimary: row.is_primary,
          availabilityStatus: row.availability_status,
          affiliateUrl: row.affiliate_url,
          merchantProductUrl: row.merchant_product_url,
        })),
      }
    : null;

  return resolveOutboundFromRecord({
    product: record,
    merchantSlug: input.merchantSlug,
  });
}

import { NormalizedImportRow } from "./types";

function hasText(value: string | null): boolean {
  return Boolean(value && value.trim().length > 0);
}

function hasList(value: string[] | null): boolean {
  return Boolean(value && value.length > 0);
}

export function calculateDataQualityScore(row: NormalizedImportRow): number {
  const { product, productMerchant } = row;

  let score = 0;

  if (hasText(product.image_url_primary)) score += 15;
  if (hasText(product.short_verdict)) score += 10;
  if (hasList(product.best_for)) score += 8;
  if (hasList(product.pros)) score += 8;
  if (hasList(product.cons)) score += 8;

  if (product.price_min !== null || product.price_max !== null || hasText(product.price_band)) score += 10;

  const hasLink = hasText(product.affiliate_url_primary) || Boolean(productMerchant && hasText(productMerchant.merchant_product_url));
  if (hasLink) score += 12;

  if (product.length_cm !== null || product.width_cm !== null) score += 8;
  if (product.sleeper_capacity !== null || product.max_weight_capacity_kg !== null) score += 8;
  if (hasText(product.material_primary)) score += 8;
  if (hasText(product.primary_use_case)) score += 7;

  return Math.min(score, 100);
}

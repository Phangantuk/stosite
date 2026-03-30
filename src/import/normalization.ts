import {
  AvailabilityStatus,
  EntityStatus,
  HandmadeFactoryType,
  IndoorOutdoor,
  MerchantType,
} from "@prisma/client";

import {
  CsvRow,
  NormalizedBrandInput,
  NormalizedImportRow,
  NormalizedMerchantInput,
  NormalizedProductInput,
  NormalizedProductMerchantInput,
} from "./types";

const TRUE_VALUES = new Set(["1", "true", "yes", "y", "on"]);
const FALSE_VALUES = new Set(["0", "false", "no", "n", "off"]);

function titleFromSlug(slug: string): string {
  return slug
    .split("-")
    .filter((part) => part.length > 0)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join(" ");
}

function cleanWhitespace(input: string): string {
  return input.replace(/\s+/g, " ").trim();
}

function rawField(row: CsvRow, keys: string[]): string | null {
  for (const key of keys) {
    const direct = row[key];
    if (typeof direct === "string") {
      const cleaned = cleanWhitespace(direct);
      if (cleaned.length > 0) {
        return cleaned;
      }
    }

    const loweredKey = key.toLowerCase();
    const matched = Object.entries(row).find(([header]) => header.trim().toLowerCase() === loweredKey)?.[1];
    if (typeof matched === "string") {
      const cleaned = cleanWhitespace(matched);
      if (cleaned.length > 0) {
        return cleaned;
      }
    }
  }

  return null;
}

export function toNullIfEmpty(input: string | null): string | null {
  if (!input) {
    return null;
  }

  const cleaned = cleanWhitespace(input);
  return cleaned.length > 0 ? cleaned : null;
}

export function normalizeSlug(input: string | null): string | null {
  const cleaned = toNullIfEmpty(input);
  if (!cleaned) {
    return null;
  }

  const slug = cleaned
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  return slug.length > 0 ? slug : null;
}

export function normalizeBoolean(input: string | null): boolean | null {
  if (!input) {
    return null;
  }

  const normalized = input.trim().toLowerCase();

  if (TRUE_VALUES.has(normalized)) {
    return true;
  }

  if (FALSE_VALUES.has(normalized)) {
    return false;
  }

  return null;
}

export function normalizeNumber(input: string | null): number | null {
  if (!input) {
    return null;
  }

  const candidate = input.replace(/[^0-9.+-]/g, "");
  if (!candidate) {
    return null;
  }

  const value = Number(candidate);
  return Number.isFinite(value) ? value : null;
}

export function normalizeInteger(input: string | null): number | null {
  const value = normalizeNumber(input);
  if (value === null) {
    return null;
  }

  return Number.isInteger(value) ? value : Math.round(value);
}

export function normalizeDate(input: string | null): Date | null {
  if (!input) {
    return null;
  }

  const candidate = new Date(input);
  return Number.isNaN(candidate.getTime()) ? null : candidate;
}

export function normalizeList(input: string | null): string[] | null {
  if (!input) {
    return null;
  }

  const values = input
    .split(/[|;,]/g)
    .map((entry) => cleanWhitespace(entry))
    .filter((entry) => entry.length > 0);

  return values.length > 0 ? Array.from(new Set(values)) : null;
}

export function normalizeCurrency(input: string | null): string | null {
  const value = toNullIfEmpty(input);
  if (!value) {
    return null;
  }

  const cleaned = value.toUpperCase().replace(/[^A-Z]/g, "");
  return cleaned.length === 3 ? cleaned : null;
}

export function normalizePriceBand(input: string | null): string | null {
  const value = toNullIfEmpty(input);
  if (!value) {
    return null;
  }

  const normalized = value.toLowerCase();
  const map: Record<string, string> = {
    budget: "BUDGET",
    entry: "BUDGET",
    low: "BUDGET",
    mid: "MID",
    midrange: "MID",
    "mid-range": "MID",
    premium: "PREMIUM",
    high: "PREMIUM",
    luxury: "LUXURY",
  };

  return map[normalized] ?? value.toUpperCase().replace(/\s+/g, "_");
}

function normalizeEnum<T extends string>(
  input: string | null,
  map: Record<string, T>,
  fallback: T,
): T {
  if (!input) {
    return fallback;
  }

  const key = input.trim().toLowerCase().replace(/\s+/g, "_");
  return map[key] ?? fallback;
}

function normalizeOptionalEnum<T extends string>(input: string | null, map: Record<string, T>): T | null {
  if (!input) {
    return null;
  }

  const key = input.trim().toLowerCase().replace(/\s+/g, "_");
  return map[key] ?? null;
}

export function normalizeEntityStatus(input: string | null, fallback: EntityStatus = EntityStatus.ACTIVE): EntityStatus {
  return normalizeEnum<EntityStatus>(
    input,
    {
      draft: EntityStatus.DRAFT,
      active: EntityStatus.ACTIVE,
      inactive: EntityStatus.INACTIVE,
      archived: EntityStatus.ARCHIVED,
      hidden: EntityStatus.INACTIVE,
    },
    fallback,
  );
}

export function normalizeIndoorOutdoor(input: string | null): IndoorOutdoor | null {
  return normalizeOptionalEnum<IndoorOutdoor>(input, {
    indoor: IndoorOutdoor.INDOOR,
    outdoor: IndoorOutdoor.OUTDOOR,
    both: IndoorOutdoor.BOTH,
    indoor_outdoor: IndoorOutdoor.BOTH,
    "indoor/outdoor": IndoorOutdoor.BOTH,
  });
}

export function normalizeMerchantType(input: string | null): MerchantType {
  return normalizeEnum<MerchantType>(
    input,
    {
      brand_store: MerchantType.BRAND_STORE,
      brandstore: MerchantType.BRAND_STORE,
      marketplace: MerchantType.MARKETPLACE,
      retailer: MerchantType.RETAILER,
      specialty_outdoor: MerchantType.SPECIALTY_OUTDOOR,
      specialty: MerchantType.SPECIALTY_OUTDOOR,
      other: MerchantType.OTHER,
    },
    MerchantType.RETAILER,
  );
}

export function normalizeAvailabilityStatus(input: string | null): AvailabilityStatus {
  return normalizeEnum<AvailabilityStatus>(
    input,
    {
      in_stock: AvailabilityStatus.IN_STOCK,
      instock: AvailabilityStatus.IN_STOCK,
      out_of_stock: AvailabilityStatus.OUT_OF_STOCK,
      outofstock: AvailabilityStatus.OUT_OF_STOCK,
      preorder: AvailabilityStatus.PREORDER,
      pre_order: AvailabilityStatus.PREORDER,
      discontinued: AvailabilityStatus.DISCONTINUED,
      unknown: AvailabilityStatus.UNKNOWN,
    },
    AvailabilityStatus.UNKNOWN,
  );
}

export function normalizeHandmadeFactoryType(input: string | null): HandmadeFactoryType | null {
  return normalizeOptionalEnum<HandmadeFactoryType>(input, {
    handmade: HandmadeFactoryType.HANDMADE,
    factory: HandmadeFactoryType.FACTORY,
    hybrid: HandmadeFactoryType.HYBRID,
  });
}

export function normalizeImportRow(raw: CsvRow, rowNumber: number): NormalizedImportRow {
  const productSlug = normalizeSlug(rawField(raw, ["slug", "product_slug"]));
  const productName = toNullIfEmpty(rawField(raw, ["product_name"])) ?? toNullIfEmpty(rawField(raw, ["short_name"])) ?? productSlug ?? "untitled";
  const rawBrandSlug = normalizeSlug(rawField(raw, ["brand_slug"]));
  const brandName = toNullIfEmpty(rawField(raw, ["brand", "brand_name"])) ?? (rawBrandSlug ? titleFromSlug(rawBrandSlug) : null);
  const brandSlug = rawBrandSlug ?? normalizeSlug(brandName) ?? (productSlug ? `${productSlug}-brand` : null);

  const rawMerchantSlug = normalizeSlug(rawField(raw, ["merchant_slug"]));
  const merchantName = toNullIfEmpty(rawField(raw, ["merchant_name"])) ?? (rawMerchantSlug ? titleFromSlug(rawMerchantSlug) : null);
  const merchantSlug = rawMerchantSlug ?? normalizeSlug(merchantName) ?? (productSlug ? `${productSlug}-merchant` : null);

  const merchantProductUrl = toNullIfEmpty(rawField(raw, ["merchant_product_url"]));
  const merchantAffiliateUrl = toNullIfEmpty(rawField(raw, ["product_merchant_affiliate_url", "merchant_affiliate_url"]));
  const resolvedMerchantProductUrl = merchantProductUrl ?? merchantAffiliateUrl;

  const product: NormalizedProductInput = {
    slug: productSlug ?? `missing-slug-row-${rowNumber}`,
    status: normalizeEntityStatus(rawField(raw, ["status"])),
    product_name: productName,
    short_name: toNullIfEmpty(rawField(raw, ["short_name"])),
    primary_type: toNullIfEmpty(rawField(raw, ["primary_type"])) ?? "unknown",
    secondary_types: normalizeList(rawField(raw, ["secondary_types"])),
    primary_use_case: toNullIfEmpty(rawField(raw, ["primary_use_case"])),
    secondary_use_cases: normalizeList(rawField(raw, ["secondary_use_cases"])),
    material_primary: toNullIfEmpty(rawField(raw, ["material_primary"])),
    material_secondary: toNullIfEmpty(rawField(raw, ["material_secondary"])),
    sleeper_capacity: normalizeInteger(rawField(raw, ["sleeper_capacity"])),
    max_weight_capacity_kg: normalizeNumber(rawField(raw, ["max_weight_capacity_kg"])),
    product_weight_kg: normalizeNumber(rawField(raw, ["product_weight_kg"])),
    packed_size_class: toNullIfEmpty(rawField(raw, ["packed_size_class"])),
    length_cm: normalizeNumber(rawField(raw, ["length_cm"])),
    width_cm: normalizeNumber(rawField(raw, ["width_cm"])),
    indoor_outdoor: normalizeIndoorOutdoor(rawField(raw, ["indoor_outdoor"])),
    stand_required: normalizeBoolean(rawField(raw, ["stand_required"])),
    stand_included: normalizeBoolean(rawField(raw, ["stand_included"])),
    stand_compatible: normalizeBoolean(rawField(raw, ["stand_compatible"])),
    requires_trees: normalizeBoolean(rawField(raw, ["requires_trees"])),
    tree_straps_included: normalizeBoolean(rawField(raw, ["tree_straps_included"])),
    carabiners_included: normalizeBoolean(rawField(raw, ["carabiners_included"])),
    bug_net: normalizeBoolean(rawField(raw, ["bug_net"])),
    integrated_bug_net: normalizeBoolean(rawField(raw, ["integrated_bug_net"])),
    tarp_compatible: normalizeBoolean(rawField(raw, ["tarp_compatible"])),
    rain_ready: normalizeBoolean(rawField(raw, ["rain_ready"])),
    fast_dry: normalizeBoolean(rawField(raw, ["fast_dry"])),
    weather_resistant: normalizeBoolean(rawField(raw, ["weather_resistant"])),
    uv_resistant: normalizeBoolean(rawField(raw, ["uv_resistant", "UV_resistant"])),
    machine_washable: normalizeBoolean(rawField(raw, ["machine_washable"])),
    handmade: normalizeBoolean(rawField(raw, ["handmade"])),
    artisan_made: normalizeBoolean(rawField(raw, ["artisan_made"])),
    origin_country: toNullIfEmpty(rawField(raw, ["origin_country"])),
    made_in_country: toNullIfEmpty(rawField(raw, ["made_in_country"])),
    shipping_regions: normalizeList(rawField(raw, ["shipping_regions"])),
    price_min: normalizeNumber(rawField(raw, ["price_min"])),
    price_max: normalizeNumber(rawField(raw, ["price_max"])),
    currency: normalizeCurrency(rawField(raw, ["currency"])),
    price_band: normalizePriceBand(rawField(raw, ["price_band"])),
    comfort_class: toNullIfEmpty(rawField(raw, ["comfort_class"])),
    portability_class: toNullIfEmpty(rawField(raw, ["portability_class"])),
    features: normalizeList(rawField(raw, ["features"])),
    image_url_primary: toNullIfEmpty(rawField(raw, ["image_url_primary"])),
    image_urls: normalizeList(rawField(raw, ["image_urls"])),
    affiliate_url_primary: toNullIfEmpty(rawField(raw, ["affiliate_url_primary"])),
    affiliate_url_secondary: toNullIfEmpty(rawField(raw, ["affiliate_url_secondary"])),
    short_verdict: toNullIfEmpty(rawField(raw, ["short_verdict"])),
    best_for: normalizeList(rawField(raw, ["best_for"])),
    not_for: normalizeList(rawField(raw, ["not_for"])),
    pros: normalizeList(rawField(raw, ["pros"])),
    cons: normalizeList(rawField(raw, ["cons"])),
    score_comfort: normalizeNumber(rawField(raw, ["score_comfort"])),
    score_portability: normalizeNumber(rawField(raw, ["score_portability"])),
    score_value: normalizeNumber(rawField(raw, ["score_value"])),
    score_durability: normalizeNumber(rawField(raw, ["score_durability"])),
    score_weather_readiness: normalizeNumber(rawField(raw, ["score_weather_readiness"])),
    score_beginner_friendliness: normalizeNumber(rawField(raw, ["score_beginner_friendliness"])),
    score_overall: normalizeNumber(rawField(raw, ["score_overall"])),
    data_quality_score: 0,
    last_verified_at: normalizeDate(rawField(raw, ["last_verified_at"])),
  };

  const brand: NormalizedBrandInput | null =
    brandSlug && brandName
      ? {
          slug: brandSlug,
          brand_name: brandName,
          country: toNullIfEmpty(rawField(raw, ["brand_country"])),
          founded_year: normalizeInteger(rawField(raw, ["brand_founded_year"])),
          description_short: toNullIfEmpty(rawField(raw, ["brand_description_short"])),
          description_long: toNullIfEmpty(rawField(raw, ["brand_description_long"])),
          positioning_class: toNullIfEmpty(rawField(raw, ["brand_positioning_class"])),
          handmade_vs_factory: normalizeHandmadeFactoryType(rawField(raw, ["brand_handmade_vs_factory"])),
          primary_use_cases: normalizeList(rawField(raw, ["brand_primary_use_cases"])),
          primary_materials: normalizeList(rawField(raw, ["brand_primary_materials"])),
          price_band: normalizePriceBand(rawField(raw, ["brand_price_band"])),
          shipping_regions: normalizeList(rawField(raw, ["brand_shipping_regions"])),
          site_url: toNullIfEmpty(rawField(raw, ["brand_site_url"])),
          logo_url: toNullIfEmpty(rawField(raw, ["brand_logo_url"])),
          affiliate_available: normalizeBoolean(rawField(raw, ["brand_affiliate_available"])) ?? false,
          status: normalizeEntityStatus(rawField(raw, ["brand_status"]), EntityStatus.ACTIVE),
        }
      : null;

  const merchant: NormalizedMerchantInput | null =
    merchantSlug && merchantName
      ? {
          slug: merchantSlug,
          merchant_name: merchantName,
          merchant_type: normalizeMerchantType(rawField(raw, ["merchant_type"])),
          regions: normalizeList(rawField(raw, ["merchant_regions"])),
          affiliate_network: toNullIfEmpty(rawField(raw, ["merchant_affiliate_network"])),
          base_url: toNullIfEmpty(rawField(raw, ["merchant_base_url"])),
          status: normalizeEntityStatus(rawField(raw, ["merchant_status"]), EntityStatus.ACTIVE),
        }
      : null;

  const productMerchant: NormalizedProductMerchantInput | null =
    merchant && resolvedMerchantProductUrl
      ? {
          merchant_product_url: resolvedMerchantProductUrl,
          affiliate_url: merchantAffiliateUrl,
          availability_status: normalizeAvailabilityStatus(rawField(raw, ["availability_status"])),
          price: normalizeNumber(rawField(raw, ["merchant_price", "product_merchant_price"])),
          currency: normalizeCurrency(rawField(raw, ["merchant_currency", "product_merchant_currency"])),
          shipping_regions: normalizeList(rawField(raw, ["merchant_shipping_regions"])),
          last_checked_at: normalizeDate(rawField(raw, ["last_checked_at"])),
          is_primary: normalizeBoolean(rawField(raw, ["is_primary"])) ?? false,
        }
      : null;

  return {
    rowNumber,
    slug: productSlug,
    brand,
    product,
    merchant,
    productMerchant,
  };
}

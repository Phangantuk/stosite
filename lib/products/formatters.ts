import { type IndoorOutdoor, type Prisma } from "@prisma/client";

import { humanizeSlug } from "@/lib/metadata";

import type { ProductSpecRow } from "./types";

function decimalToNumber(value: Prisma.Decimal | null | undefined): number | null {
  if (!value) {
    return null;
  }

  return Number(value);
}

function toStringArray(value: Prisma.JsonValue | null): string[] {
  if (!value) {
    return [];
  }

  if (Array.isArray(value)) {
    return value
      .map((item) => (typeof item === "string" ? item.trim() : ""))
      .filter((item) => item.length > 0);
  }

  if (typeof value === "string" && value.trim().length > 0) {
    return [value.trim()];
  }

  return [];
}

function toYesNo(value: boolean | null): string | null {
  if (value === null || value === undefined) {
    return null;
  }

  return value ? "Yes" : "No";
}

function formatKg(value: Prisma.Decimal | null): string | null {
  const numeric = decimalToNumber(value);
  if (numeric === null) {
    return null;
  }

  return `${numeric.toFixed(2).replace(/\.00$/, "")} kg`;
}

function formatCm(value: Prisma.Decimal | null): string | null {
  const numeric = decimalToNumber(value);
  if (numeric === null) {
    return null;
  }

  return `${numeric.toFixed(1).replace(/\.0$/, "")} cm`;
}

function formatIndoorOutdoor(value: IndoorOutdoor | null): string | null {
  if (!value) {
    return null;
  }

  return humanizeSlug(value.toLowerCase());
}

function formatPriceRange(min: Prisma.Decimal | null, max: Prisma.Decimal | null, currency: string | null): string | null {
  const minNumber = decimalToNumber(min);
  const maxNumber = decimalToNumber(max);
  const prefix = currency ? `${currency} ` : "";

  if (minNumber !== null && maxNumber !== null) {
    return `${prefix}${minNumber.toFixed(2)} - ${prefix}${maxNumber.toFixed(2)}`;
  }

  if (minNumber !== null) {
    return `From ${prefix}${minNumber.toFixed(2)}`;
  }

  if (maxNumber !== null) {
    return `Up to ${prefix}${maxNumber.toFixed(2)}`;
  }

  return null;
}

function pushRow(rows: ProductSpecRow[], label: string, value: string | null): void {
  if (!value || value.trim().length === 0) {
    return;
  }

  rows.push({ label, value });
}

export function extractStringArray(value: Prisma.JsonValue | null): string[] {
  return toStringArray(value);
}

export function formatMoney(value: Prisma.Decimal | null, currency: string | null): string | null {
  const numeric = decimalToNumber(value);
  if (numeric === null) {
    return null;
  }

  const prefix = currency ? `${currency} ` : "";
  return `${prefix}${numeric.toFixed(2)}`;
}

export function humanizeAvailability(value: string): string {
  return humanizeSlug(value.toLowerCase().replace(/_/g, "-"));
}

export function buildSpecs(product: {
  primary_type: string;
  secondary_types: Prisma.JsonValue | null;
  primary_use_case: string | null;
  secondary_use_cases: Prisma.JsonValue | null;
  material_primary: string | null;
  material_secondary: string | null;
  sleeper_capacity: number | null;
  max_weight_capacity_kg: Prisma.Decimal | null;
  product_weight_kg: Prisma.Decimal | null;
  packed_size_class: string | null;
  length_cm: Prisma.Decimal | null;
  width_cm: Prisma.Decimal | null;
  indoor_outdoor: IndoorOutdoor | null;
  stand_required: boolean | null;
  stand_included: boolean | null;
  stand_compatible: boolean | null;
  bug_net: boolean | null;
  integrated_bug_net: boolean | null;
  tarp_compatible: boolean | null;
  rain_ready: boolean | null;
  fast_dry: boolean | null;
  weather_resistant: boolean | null;
  uv_resistant: boolean | null;
  handmade: boolean | null;
  artisan_made: boolean | null;
  origin_country: string | null;
  made_in_country: string | null;
  price_band: string | null;
  price_min: Prisma.Decimal | null;
  price_max: Prisma.Decimal | null;
  currency: string | null;
}): ProductSpecRow[] {
  const rows: ProductSpecRow[] = [];

  const secondaryTypes = extractStringArray(product.secondary_types);
  const secondaryUseCases = extractStringArray(product.secondary_use_cases);

  const typeValue =
    secondaryTypes.length > 0 ? `${product.primary_type} (also: ${secondaryTypes.join(", ")})` : product.primary_type;

  const useCaseValue =
    product.primary_use_case && secondaryUseCases.length > 0
      ? `${product.primary_use_case} (also: ${secondaryUseCases.join(", ")})`
      : product.primary_use_case;

  pushRow(rows, "Type", typeValue);
  pushRow(rows, "Use Case", useCaseValue);

  pushRow(rows, "Material", [product.material_primary, product.material_secondary].filter(Boolean).join(" / "));
  pushRow(rows, "Sleeper Capacity", product.sleeper_capacity ? `${product.sleeper_capacity}` : null);
  pushRow(rows, "Max Weight Capacity", formatKg(product.max_weight_capacity_kg));
  pushRow(rows, "Product Weight", formatKg(product.product_weight_kg));
  pushRow(rows, "Packed Size Class", product.packed_size_class);
  pushRow(rows, "Length", formatCm(product.length_cm));
  pushRow(rows, "Width", formatCm(product.width_cm));
  pushRow(rows, "Indoor / Outdoor", formatIndoorOutdoor(product.indoor_outdoor));
  pushRow(rows, "Stand Required", toYesNo(product.stand_required));
  pushRow(rows, "Stand Included", toYesNo(product.stand_included));
  pushRow(rows, "Stand Compatible", toYesNo(product.stand_compatible));
  pushRow(rows, "Bug Net", toYesNo(product.bug_net));
  pushRow(rows, "Integrated Bug Net", toYesNo(product.integrated_bug_net));
  pushRow(rows, "Tarp Compatible", toYesNo(product.tarp_compatible));
  pushRow(rows, "Rain Ready", toYesNo(product.rain_ready));
  pushRow(rows, "Fast Dry", toYesNo(product.fast_dry));
  pushRow(rows, "Weather Resistant", toYesNo(product.weather_resistant));
  pushRow(rows, "UV Resistant", toYesNo(product.uv_resistant));
  pushRow(rows, "Handmade", toYesNo(product.handmade));
  pushRow(rows, "Artisan Made", toYesNo(product.artisan_made));
  pushRow(rows, "Origin Country", product.origin_country ?? product.made_in_country);
  pushRow(rows, "Price Range", formatPriceRange(product.price_min, product.price_max, product.currency));
  pushRow(rows, "Price Band", product.price_band);

  return rows;
}

export function buildWhyItStandsOut(product: {
  short_verdict: string | null;
  features: Prisma.JsonValue | null;
  integrated_bug_net: boolean | null;
  weather_resistant: boolean | null;
  rain_ready: boolean | null;
  fast_dry: boolean | null;
  tree_straps_included: boolean | null;
  stand_compatible: boolean | null;
  primary_use_case: string | null;
  material_primary: string | null;
  price_band: string | null;
}): string[] {
  const highlights: string[] = [];

  if (product.short_verdict) {
    highlights.push(product.short_verdict);
  }

  for (const feature of extractStringArray(product.features).slice(0, 3)) {
    highlights.push(feature);
  }

  if (product.integrated_bug_net) {
    highlights.push("Integrated bug net reduces extra setup steps.");
  }

  if (product.weather_resistant || product.rain_ready) {
    highlights.push("Better weather readiness than entry-level options.");
  }

  if (product.fast_dry) {
    highlights.push("Fast-dry behavior helps in damp conditions.");
  }

  if (product.tree_straps_included) {
    highlights.push("Comes with tree straps for quicker setup.");
  }

  if (product.stand_compatible) {
    highlights.push("Can be used with compatible stands.");
  }

  if (product.material_primary && product.primary_use_case) {
    highlights.push(`Built around ${product.material_primary} for ${product.primary_use_case} use.`);
  }

  if (product.price_band) {
    highlights.push(`Positioned in the ${product.price_band.toLowerCase()} tier.`);
  }

  const unique = Array.from(new Set(highlights.map((entry) => entry.trim()).filter((entry) => entry.length > 0)));

  return unique.slice(0, 5);
}

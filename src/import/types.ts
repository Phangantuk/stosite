import {
  AvailabilityStatus,
  EntityStatus,
  HandmadeFactoryType,
  IndoorOutdoor,
  MerchantType,
} from "@prisma/client";

export type CsvRow = Record<string, string>;

export interface ParsedCsv {
  headers: string[];
  rows: CsvRow[];
}

export interface RowIssue {
  rowNumber: number;
  slug: string | null;
  messages: string[];
}

export interface CounterSummary {
  created: number;
  updated: number;
}

export interface ImportSummary {
  totalRowsProcessed: number;
  importedCount: number;
  updatedCount: number;
  incompleteCount: number;
  hiddenCount: number;
  skippedCount: number;
  brandCount: CounterSummary;
  merchantCount: CounterSummary;
  productMerchantCount: CounterSummary;
  rowValidationErrors: RowIssue[];
  rowWarnings: RowIssue[];
}

export interface NormalizedBrandInput {
  slug: string;
  brand_name: string;
  country: string | null;
  founded_year: number | null;
  description_short: string | null;
  description_long: string | null;
  positioning_class: string | null;
  handmade_vs_factory: HandmadeFactoryType | null;
  primary_use_cases: string[] | null;
  primary_materials: string[] | null;
  price_band: string | null;
  shipping_regions: string[] | null;
  site_url: string | null;
  logo_url: string | null;
  affiliate_available: boolean;
  status: EntityStatus;
}

export interface NormalizedProductInput {
  slug: string;
  status: EntityStatus;
  product_name: string;
  short_name: string | null;
  primary_type: string;
  secondary_types: string[] | null;
  primary_use_case: string | null;
  secondary_use_cases: string[] | null;
  material_primary: string | null;
  material_secondary: string | null;
  sleeper_capacity: number | null;
  max_weight_capacity_kg: number | null;
  product_weight_kg: number | null;
  packed_size_class: string | null;
  length_cm: number | null;
  width_cm: number | null;
  indoor_outdoor: IndoorOutdoor | null;
  stand_required: boolean | null;
  stand_included: boolean | null;
  stand_compatible: boolean | null;
  requires_trees: boolean | null;
  tree_straps_included: boolean | null;
  carabiners_included: boolean | null;
  bug_net: boolean | null;
  integrated_bug_net: boolean | null;
  tarp_compatible: boolean | null;
  rain_ready: boolean | null;
  fast_dry: boolean | null;
  weather_resistant: boolean | null;
  uv_resistant: boolean | null;
  machine_washable: boolean | null;
  handmade: boolean | null;
  artisan_made: boolean | null;
  origin_country: string | null;
  made_in_country: string | null;
  shipping_regions: string[] | null;
  price_min: number | null;
  price_max: number | null;
  currency: string | null;
  price_band: string | null;
  comfort_class: string | null;
  portability_class: string | null;
  features: string[] | null;
  image_url_primary: string | null;
  image_urls: string[] | null;
  affiliate_url_primary: string | null;
  affiliate_url_secondary: string | null;
  short_verdict: string | null;
  best_for: string[] | null;
  not_for: string[] | null;
  pros: string[] | null;
  cons: string[] | null;
  score_comfort: number | null;
  score_portability: number | null;
  score_value: number | null;
  score_durability: number | null;
  score_weather_readiness: number | null;
  score_beginner_friendliness: number | null;
  score_overall: number | null;
  data_quality_score: number;
  last_verified_at: Date | null;
}

export interface NormalizedMerchantInput {
  slug: string;
  merchant_name: string;
  merchant_type: MerchantType;
  regions: string[] | null;
  affiliate_network: string | null;
  base_url: string | null;
  status: EntityStatus;
}

export interface NormalizedProductMerchantInput {
  merchant_product_url: string;
  affiliate_url: string | null;
  availability_status: AvailabilityStatus;
  price: number | null;
  currency: string | null;
  shipping_regions: string[] | null;
  last_checked_at: Date | null;
  is_primary: boolean;
}

export interface NormalizedImportRow {
  rowNumber: number;
  slug: string | null;
  brand: NormalizedBrandInput | null;
  product: NormalizedProductInput;
  merchant: NormalizedMerchantInput | null;
  productMerchant: NormalizedProductMerchantInput | null;
}

export interface RowValidationResult {
  blockingErrors: string[];
  validationErrors: string[];
  warnings: string[];
  incomplete: boolean;
  effectiveStatus: EntityStatus;
}

export interface ImportOptions {
  dryRun?: boolean;
}

export interface UpsertResult {
  created: boolean;
}

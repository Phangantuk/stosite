import type { IndoorOutdoor, Prisma } from "@prisma/client";

export const CATALOG_PAGE_SIZE = 12;

export type CatalogSort = "featured" | "best_overall" | "price_asc" | "price_desc" | "portability" | "comfort";

export type CatalogBooleanFilter = boolean | null;

// MVP semantics:
// - included: stand_included = true
// - compatible: stand_compatible = true
// - freestanding: requires_trees = false
export type StandSupportFilter = "included" | "compatible" | "freestanding" | null;

export interface CatalogFilters {
  type: string | null;
  use_case: string | null;
  material: string | null;
  price_band: string | null;
  sleeper_capacity: number | null;
  stand_support: StandSupportFilter;
  indoor_outdoor: IndoorOutdoor | null;
  bug_net: CatalogBooleanFilter;
  handmade: CatalogBooleanFilter;
}

export interface CatalogQueryState {
  filters: CatalogFilters;
  sort: CatalogSort;
  page: number;
  pageSize: number;
}

export interface CatalogFilterOption {
  value: string;
  label: string;
}

export interface CatalogFilterOptions {
  types: CatalogFilterOption[];
  useCases: CatalogFilterOption[];
  materials: CatalogFilterOption[];
  priceBands: CatalogFilterOption[];
  sleeperCapacities: CatalogFilterOption[];
}

export interface CatalogSortOption {
  value: CatalogSort;
  label: string;
}

export interface CatalogProductCard {
  slug: string;
  productName: string;
  brandName: string;
  imageUrl: string | null;
  shortVerdict: string | null;
  primaryType: string;
  primaryUseCase: string | null;
  priceLabel: string | null;
  quickFeatures: string[];
}

export interface CatalogPageData {
  products: CatalogProductCard[];
  query: CatalogQueryState;
  totalCount: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
  appliedFilterCount: number;
  options: CatalogFilterOptions;
  basePath: string;
}

export interface CatalogLoaderOptions {
  basePath?: string;
  extraWhere?: Prisma.ProductWhereInput;
}

export type RawCatalogSearchParams = Record<string, string | string[] | undefined>;

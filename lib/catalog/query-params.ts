import { IndoorOutdoor } from "@prisma/client";

import type {
  CatalogFilterOption,
  CatalogFilters,
  CatalogQueryState,
  CatalogSort,
  CatalogSortOption,
  RawCatalogSearchParams,
  StandSupportFilter,
} from "./types";
import { CATALOG_PAGE_SIZE } from "./types";

const MAX_STRING_LENGTH = 80;
const MAX_PAGE = 999;

const SORT_OPTIONS: CatalogSortOption[] = [
  { value: "featured", label: "Featured" },
  { value: "best_overall", label: "Best Overall" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "portability", label: "Best Portability" },
  { value: "comfort", label: "Best Comfort" },
];

const SORT_SET = new Set<CatalogSort>(SORT_OPTIONS.map((option) => option.value));

const STAND_SUPPORT_VALUES: StandSupportFilter[] = ["included", "compatible", "freestanding"];

function firstParam(input: string | string[] | undefined): string | null {
  if (Array.isArray(input)) {
    return input[0] ?? null;
  }

  return input ?? null;
}

function sanitizeString(value: string | null): string | null {
  if (!value) {
    return null;
  }

  const cleaned = value.trim().replace(/\s+/g, " ");
  if (cleaned.length === 0) {
    return null;
  }

  return cleaned.slice(0, MAX_STRING_LENGTH);
}

function parsePositiveInt(value: string | null): number | null {
  if (!value) {
    return null;
  }

  const number = Number(value);
  if (!Number.isInteger(number) || number <= 0) {
    return null;
  }

  return number;
}

function parseBooleanFilter(value: string | null): boolean | null {
  if (!value) {
    return null;
  }

  const normalized = value.trim().toLowerCase();

  if (["1", "true", "yes", "y"].includes(normalized)) {
    return true;
  }

  if (["0", "false", "no", "n"].includes(normalized)) {
    return false;
  }

  return null;
}

function parseSort(value: string | null): CatalogSort {
  if (!value) {
    return "featured";
  }

  const normalized = value.trim().toLowerCase() as CatalogSort;
  return SORT_SET.has(normalized) ? normalized : "featured";
}

function parseStandSupport(value: string | null): StandSupportFilter {
  if (!value) {
    return null;
  }

  const normalized = value.trim().toLowerCase() as StandSupportFilter;
  return STAND_SUPPORT_VALUES.includes(normalized) ? normalized : null;
}

function parseIndoorOutdoor(value: string | null): IndoorOutdoor | null {
  if (!value) {
    return null;
  }

  const normalized = value.trim().toLowerCase();

  if (normalized === "indoor") {
    return IndoorOutdoor.INDOOR;
  }

  if (normalized === "outdoor") {
    return IndoorOutdoor.OUTDOOR;
  }

  if (normalized === "both" || normalized === "indoor_outdoor" || normalized === "indoor/outdoor") {
    return IndoorOutdoor.BOTH;
  }

  return null;
}

export function parseCatalogQuery(raw: RawCatalogSearchParams): CatalogQueryState {
  const filters: CatalogFilters = {
    type: sanitizeString(firstParam(raw.type)),
    use_case: sanitizeString(firstParam(raw.use_case)),
    material: sanitizeString(firstParam(raw.material)),
    price_band: sanitizeString(firstParam(raw.price_band)),
    sleeper_capacity: parsePositiveInt(firstParam(raw.sleeper_capacity)),
    stand_support: parseStandSupport(firstParam(raw.stand_support)),
    indoor_outdoor: parseIndoorOutdoor(firstParam(raw.indoor_outdoor)),
    bug_net: parseBooleanFilter(firstParam(raw.bug_net)),
    handmade: parseBooleanFilter(firstParam(raw.handmade)),
  };

  const sort = parseSort(firstParam(raw.sort));

  const parsedPage = parsePositiveInt(firstParam(raw.page));
  const page = parsedPage ? Math.min(parsedPage, MAX_PAGE) : 1;

  return {
    filters,
    sort,
    page,
    pageSize: CATALOG_PAGE_SIZE,
  };
}

export function countAppliedFilters(filters: CatalogFilters): number {
  return Object.values(filters).filter((value) => value !== null).length;
}

export function formatOptionLabel(value: string): string {
  return value
    .replace(/[_-]+/g, " ")
    .split(" ")
    .filter((part) => part.length > 0)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join(" ");
}

export function toCatalogOption(values: string[]): CatalogFilterOption[] {
  return values
    .filter((value) => value.trim().length > 0)
    .sort((a, b) => a.localeCompare(b))
    .map((value) => ({ value, label: formatOptionLabel(value) }));
}

export function getCatalogSortOptions(): CatalogSortOption[] {
  return SORT_OPTIONS;
}

export function buildCatalogHref(
  basePath: string,
  query: CatalogQueryState,
  overrides: Partial<CatalogQueryState & { filters: Partial<CatalogFilters> }> = {},
): string {
  const mergedFilters: CatalogFilters = {
    ...query.filters,
    ...(overrides.filters ?? {}),
  };

  const mergedSort = overrides.sort ?? query.sort;
  const mergedPage = overrides.page ?? query.page;

  const params = new URLSearchParams();

  if (mergedFilters.type) params.set("type", mergedFilters.type);
  if (mergedFilters.use_case) params.set("use_case", mergedFilters.use_case);
  if (mergedFilters.material) params.set("material", mergedFilters.material);
  if (mergedFilters.price_band) params.set("price_band", mergedFilters.price_band);
  if (mergedFilters.sleeper_capacity) params.set("sleeper_capacity", String(mergedFilters.sleeper_capacity));
  if (mergedFilters.stand_support) params.set("stand_support", mergedFilters.stand_support);
  if (mergedFilters.indoor_outdoor) params.set("indoor_outdoor", mergedFilters.indoor_outdoor.toLowerCase());
  if (mergedFilters.bug_net !== null) params.set("bug_net", String(mergedFilters.bug_net));
  if (mergedFilters.handmade !== null) params.set("handmade", String(mergedFilters.handmade));

  if (mergedSort !== "featured") {
    params.set("sort", mergedSort);
  }

  if (mergedPage > 1) {
    params.set("page", String(mergedPage));
  }

  const queryString = params.toString();
  return queryString.length > 0 ? `${basePath}?${queryString}` : basePath;
}

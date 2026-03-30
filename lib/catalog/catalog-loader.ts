import { EntityStatus, type Prisma } from "@prisma/client";

import { getPrismaClient } from "@/lib/server/prisma";

import {
  countAppliedFilters,
  parseCatalogQuery,
  toCatalogOption,
} from "./query-params";
import type {
  CatalogFilterOptions,
  CatalogFilters,
  CatalogLoaderOptions,
  CatalogPageData,
  CatalogProductCard,
  CatalogQueryState,
  CatalogSort,
  RawCatalogSearchParams,
} from "./types";

function toStringArray(value: Prisma.JsonValue | null): string[] {
  if (!value) {
    return [];
  }

  if (Array.isArray(value)) {
    return value
      .map((entry) => (typeof entry === "string" ? entry.trim() : ""))
      .filter((entry) => entry.length > 0);
  }

  if (typeof value === "string") {
    return [value.trim()].filter((entry) => entry.length > 0);
  }

  return [];
}

function formatPriceLabel(product: {
  price_band: string | null;
  price_min: Prisma.Decimal | null;
  price_max: Prisma.Decimal | null;
  currency: string | null;
}): string | null {
  const currencyPrefix = product.currency ? `${product.currency} ` : "";
  const min = product.price_min ? Number(product.price_min) : null;
  const max = product.price_max ? Number(product.price_max) : null;

  if (min !== null && max !== null) {
    return `${currencyPrefix}${min.toFixed(2)} - ${currencyPrefix}${max.toFixed(2)}`;
  }

  if (min !== null) {
    return `From ${currencyPrefix}${min.toFixed(2)}`;
  }

  if (max !== null) {
    return `Up to ${currencyPrefix}${max.toFixed(2)}`;
  }

  if (product.price_band) {
    return product.price_band;
  }

  return null;
}

function extractQuickFeatures(product: {
  features: Prisma.JsonValue | null;
  material_primary: string | null;
  sleeper_capacity: number | null;
  stand_compatible: boolean | null;
  stand_included: boolean | null;
  bug_net: boolean | null;
  integrated_bug_net: boolean | null;
  weather_resistant: boolean | null;
}): string[] {
  const features = toStringArray(product.features).slice(0, 3);

  if (features.length >= 3) {
    return features;
  }

  const derived: string[] = [];

  if (product.material_primary) {
    derived.push(product.material_primary);
  }

  if (product.sleeper_capacity) {
    derived.push(`${product.sleeper_capacity} sleeper`);
  }

  if (product.stand_included) {
    derived.push("stand included");
  } else if (product.stand_compatible) {
    derived.push("stand compatible");
  }

  if (product.bug_net || product.integrated_bug_net) {
    derived.push("bug net support");
  }

  if (product.weather_resistant) {
    derived.push("weather resistant");
  }

  return [...features, ...derived].slice(0, 3);
}

function buildWhere(filters: CatalogFilters, extraWhere?: Prisma.ProductWhereInput): Prisma.ProductWhereInput {
  const andFilters: Prisma.ProductWhereInput[] = [];

  if (filters.type) {
    andFilters.push({ primary_type: { equals: filters.type, mode: "insensitive" } });
  }

  if (filters.use_case) {
    andFilters.push({ primary_use_case: { equals: filters.use_case, mode: "insensitive" } });
  }

  if (filters.material) {
    andFilters.push({ material_primary: { equals: filters.material, mode: "insensitive" } });
  }

  if (filters.price_band) {
    andFilters.push({ price_band: { equals: filters.price_band, mode: "insensitive" } });
  }

  if (filters.sleeper_capacity) {
    andFilters.push({ sleeper_capacity: { gte: filters.sleeper_capacity } });
  }

  if (filters.stand_support === "included") {
    andFilters.push({ stand_included: true });
  }

  if (filters.stand_support === "compatible") {
    andFilters.push({ stand_compatible: true });
  }

  if (filters.stand_support === "freestanding") {
    andFilters.push({ requires_trees: false });
  }

  if (filters.indoor_outdoor) {
    andFilters.push({ indoor_outdoor: filters.indoor_outdoor });
  }

  if (filters.bug_net === true) {
    andFilters.push({ OR: [{ bug_net: true }, { integrated_bug_net: true }] });
  }

  if (filters.bug_net === false) {
    andFilters.push({ NOT: { OR: [{ bug_net: true }, { integrated_bug_net: true }] } });
  }

  if (filters.handmade === true) {
    andFilters.push({ OR: [{ handmade: true }, { artisan_made: true }] });
  }

  if (filters.handmade === false) {
    andFilters.push({ NOT: { OR: [{ handmade: true }, { artisan_made: true }] } });
  }

  const where: Prisma.ProductWhereInput = {
    status: EntityStatus.ACTIVE,
  };

  const allAnd = [extraWhere, ...andFilters].filter((entry): entry is Prisma.ProductWhereInput => Boolean(entry));
  if (allAnd.length > 0) {
    where.AND = allAnd;
  }

  return where;
}

function getOrderBy(sort: CatalogSort): Prisma.ProductOrderByWithRelationInput[] {
  switch (sort) {
    case "best_overall":
      return [
        { score_overall: "desc" },
        { data_quality_score: "desc" },
        { updated_at: "desc" },
        { slug: "asc" },
      ];
    case "price_asc":
      return [
        { price_min: { sort: "asc", nulls: "last" } },
        { price_max: { sort: "asc", nulls: "last" } },
        { slug: "asc" },
      ];
    case "price_desc":
      return [
        { price_max: { sort: "desc", nulls: "last" } },
        { price_min: { sort: "desc", nulls: "last" } },
        { slug: "asc" },
      ];
    case "portability":
      return [
        { score_portability: "desc" },
        { score_overall: "desc" },
        { updated_at: "desc" },
        { slug: "asc" },
      ];
    case "comfort":
      return [
        { score_comfort: "desc" },
        { score_overall: "desc" },
        { updated_at: "desc" },
        { slug: "asc" },
      ];
    case "featured":
    default:
      return [
        { data_quality_score: "desc" },
        { score_overall: "desc" },
        { updated_at: "desc" },
        { slug: "asc" },
      ];
  }
}

async function loadFilterOptions(extraWhere?: Prisma.ProductWhereInput): Promise<CatalogFilterOptions> {
  if (!process.env.DATABASE_URL) {
    return {
      types: [],
      useCases: [],
      materials: [],
      priceBands: [],
      sleeperCapacities: [],
    };
  }

  const prisma = getPrismaClient();
  const baseWhere = buildWhere(
    {
      type: null,
      use_case: null,
      material: null,
      price_band: null,
      sleeper_capacity: null,
      stand_support: null,
      indoor_outdoor: null,
      bug_net: null,
      handmade: null,
    },
    extraWhere,
  );

  const [types, useCases, materials, priceBands, capacities] = await Promise.all([
    prisma.product.findMany({
      where: baseWhere,
      select: { primary_type: true },
      distinct: ["primary_type"],
      orderBy: { primary_type: "asc" },
      take: 100,
    }),
    prisma.product.findMany({
      where: { ...baseWhere, primary_use_case: { not: null } },
      select: { primary_use_case: true },
      distinct: ["primary_use_case"],
      orderBy: { primary_use_case: "asc" },
      take: 100,
    }),
    prisma.product.findMany({
      where: { ...baseWhere, material_primary: { not: null } },
      select: { material_primary: true },
      distinct: ["material_primary"],
      orderBy: { material_primary: "asc" },
      take: 100,
    }),
    prisma.product.findMany({
      where: { ...baseWhere, price_band: { not: null } },
      select: { price_band: true },
      distinct: ["price_band"],
      orderBy: { price_band: "asc" },
      take: 100,
    }),
    prisma.product.findMany({
      where: { ...baseWhere, sleeper_capacity: { not: null } },
      select: { sleeper_capacity: true },
      distinct: ["sleeper_capacity"],
      orderBy: { sleeper_capacity: "asc" },
      take: 20,
    }),
  ]);

  return {
    types: toCatalogOption(types.map((entry) => entry.primary_type)),
    useCases: toCatalogOption(
      useCases.map((entry) => entry.primary_use_case).filter((entry): entry is string => Boolean(entry && entry.trim().length > 0)),
    ),
    materials: toCatalogOption(
      materials
        .map((entry) => entry.material_primary)
        .filter((entry): entry is string => Boolean(entry && entry.trim().length > 0)),
    ),
    priceBands: toCatalogOption(
      priceBands.map((entry) => entry.price_band).filter((entry): entry is string => Boolean(entry && entry.trim().length > 0)),
    ),
    sleeperCapacities: capacities
      .map((entry) => entry.sleeper_capacity)
      .filter((entry): entry is number => typeof entry === "number" && Number.isInteger(entry) && entry > 0)
      .map((value) => ({ value: String(value), label: `${value}+` })),
  };
}

function mapProductCard(product: {
  slug: string;
  product_name: string;
  image_url_primary: string | null;
  short_verdict: string | null;
  primary_type: string;
  primary_use_case: string | null;
  price_band: string | null;
  price_min: Prisma.Decimal | null;
  price_max: Prisma.Decimal | null;
  currency: string | null;
  features: Prisma.JsonValue | null;
  material_primary: string | null;
  sleeper_capacity: number | null;
  stand_compatible: boolean | null;
  stand_included: boolean | null;
  bug_net: boolean | null;
  integrated_bug_net: boolean | null;
  weather_resistant: boolean | null;
  brand: { brand_name: string };
}): CatalogProductCard {
  return {
    slug: product.slug,
    productName: product.product_name,
    brandName: product.brand.brand_name,
    imageUrl: product.image_url_primary,
    shortVerdict: product.short_verdict,
    primaryType: product.primary_type,
    primaryUseCase: product.primary_use_case,
    priceLabel: formatPriceLabel(product),
    quickFeatures: extractQuickFeatures(product),
  };
}

export async function getCatalogPageData(
  rawSearchParams: RawCatalogSearchParams,
  options: CatalogLoaderOptions = {},
): Promise<CatalogPageData> {
  const query = parseCatalogQuery(rawSearchParams);
  const basePath = options.basePath ?? "/catalog";

  const emptyResult: CatalogPageData = {
    products: [],
    query,
    totalCount: 0,
    totalPages: 1,
    hasPreviousPage: false,
    hasNextPage: false,
    appliedFilterCount: countAppliedFilters(query.filters),
    options: {
      types: [],
      useCases: [],
      materials: [],
      priceBands: [],
      sleeperCapacities: [],
    },
    basePath,
  };

  if (!process.env.DATABASE_URL) {
    return emptyResult;
  }

  const prisma = getPrismaClient();
  const where = buildWhere(query.filters, options.extraWhere);

  const totalCount = await prisma.product.count({ where });
  const totalPages = Math.max(1, Math.ceil(totalCount / query.pageSize));
  const page = Math.min(query.page, totalPages);
  const skip = (page - 1) * query.pageSize;

  const [products, filterOptions] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        brand: {
          select: {
            brand_name: true,
          },
        },
      },
      orderBy: getOrderBy(query.sort),
      skip,
      take: query.pageSize,
    }),
    loadFilterOptions(options.extraWhere),
  ]);

  const normalizedQuery: CatalogQueryState = {
    ...query,
    page,
  };

  return {
    products: products.map(mapProductCard),
    query: normalizedQuery,
    totalCount,
    totalPages,
    hasPreviousPage: page > 1,
    hasNextPage: page < totalPages,
    appliedFilterCount: countAppliedFilters(normalizedQuery.filters),
    options: filterOptions,
    basePath,
  };
}

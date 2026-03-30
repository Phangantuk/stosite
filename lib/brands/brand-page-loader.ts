import { EntityStatus, type Prisma } from "@prisma/client";
import type { Metadata } from "next";

import { getCatalogPageData } from "@/lib/catalog/catalog-loader";
import type { RawCatalogSearchParams } from "@/lib/catalog/types";
import { humanizeSlug } from "@/lib/metadata";
import { buildBrandMetadata } from "@/lib/seo/metadata";
import { slugifyTaxonomyValue } from "@/lib/taxonomy/slug";
import { getPrismaClient } from "@/lib/server/prisma";

export interface BrandRelatedLink {
  label: string;
  href: string;
}

export interface BrandPageData {
  slug: string;
  brandName: string;
  descriptionShort: string | null;
  descriptionLong: string | null;
  country: string | null;
  foundedYear: number | null;
  positioningClass: string | null;
  handmadeVsFactory: string | null;
  priceBand: string | null;
  shippingRegions: string[];
  siteUrl: string | null;
  logoUrl: string | null;
  whoItsFor: string;
  strengths: string[];
  weaknesses: string[];
  relatedLinks: BrandRelatedLink[];
  listing: Awaited<ReturnType<typeof getCatalogPageData>>;
}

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

function deriveWhoItsFor(input: {
  positioningClass: string | null;
  primaryUseCases: string[];
  priceBand: string | null;
}): string {
  if (input.primaryUseCases.length > 0) {
    return `Shoppers focused on ${input.primaryUseCases.slice(0, 2).join(" and ")} use cases.`;
  }

  if (input.positioningClass) {
    return `Buyers looking for ${input.positioningClass.toLowerCase()} positioning.`;
  }

  if (input.priceBand) {
    return `Users targeting ${input.priceBand.toLowerCase()} pricing tiers.`;
  }

  return "General hammock buyers who want to compare this brand's active lineup.";
}

function deriveStrengths(input: {
  handmadeVsFactory: string | null;
  priceBand: string | null;
  primaryUseCases: string[];
  primaryMaterials: string[];
  activeProductCount: number;
}): string[] {
  const strengths: string[] = [];

  if (input.handmadeVsFactory === "HANDMADE") {
    strengths.push("Handmade-oriented positioning.");
  }

  if (input.primaryUseCases.length > 0) {
    strengths.push(`Focused use-case coverage: ${input.primaryUseCases.slice(0, 2).join(", ")}.`);
  }

  if (input.primaryMaterials.length > 0) {
    strengths.push(`Material focus includes ${input.primaryMaterials.slice(0, 2).join(", ")}.`);
  }

  if (input.activeProductCount >= 4) {
    strengths.push("Broader active lineup to compare.");
  }

  if (input.priceBand) {
    strengths.push(`Clear price positioning (${input.priceBand}).`);
  }

  if (strengths.length === 0) {
    strengths.push("Active products available for comparison.");
  }

  return strengths.slice(0, 4);
}

function deriveWeaknesses(input: {
  shippingRegions: string[];
  activeProductCount: number;
  priceBand: string | null;
  descriptionShort: string | null;
}): string[] {
  const weaknesses: string[] = [];

  if (input.activeProductCount <= 1) {
    weaknesses.push("Limited active product range right now.");
  }

  if (input.shippingRegions.length === 0) {
    weaknesses.push("Shipping-region coverage is not clearly documented.");
  }

  if (input.priceBand && ["premium", "luxury"].includes(input.priceBand.toLowerCase())) {
    weaknesses.push("May be less suitable for strict budget shoppers.");
  }

  if (!input.descriptionShort) {
    weaknesses.push("Brand background details are currently limited.");
  }

  return weaknesses.slice(0, 4);
}

function buildRelatedLinks(input: {
  brandSlug: string;
  products: Array<{ primaryType: string; primaryUseCase: string | null }>;
}): BrandRelatedLink[] {
  const links: BrandRelatedLink[] = [
    { label: "Run Finder", href: "/finder" },
    { label: "Browse Catalog", href: "/catalog" },
  ];

  const types = Array.from(new Set(input.products.map((product) => product.primaryType))).slice(0, 2);
  for (const type of types) {
    const typeSlug = slugifyTaxonomyValue(type);
    links.push({ label: `Type: ${humanizeSlug(typeSlug)}`, href: `/types/${typeSlug}` });
  }

  const useCases = Array.from(new Set(input.products.map((product) => product.primaryUseCase).filter((value): value is string => Boolean(value)))).slice(0, 2);
  for (const useCase of useCases) {
    const useCaseSlug = slugifyTaxonomyValue(useCase);
    links.push({ label: `Use Case: ${humanizeSlug(useCaseSlug)}`, href: `/use-cases/${useCaseSlug}` });
  }

  return Array.from(new Map(links.map((link) => [link.href, link])).values()).slice(0, 6);
}

export async function getBrandPageMetadata(slug: string): Promise<Metadata> {
  if (!process.env.DATABASE_URL) {
    return buildBrandMetadata({
      slug,
      title: `Brand: ${humanizeSlug(slug)}`,
      description: "Brand page with active product listings.",
    });
  }

  const prisma = getPrismaClient();
  const brand = await prisma.brand.findUnique({
    where: { slug },
    select: {
      brand_name: true,
      description_short: true,
    },
  });

  if (!brand) {
    return buildBrandMetadata({
      slug,
      title: `Brand: ${humanizeSlug(slug)}`,
      description: "Brand page with active product listings.",
    });
  }

  return buildBrandMetadata({
    slug,
    title: `${brand.brand_name} Hammocks`,
    description: brand.description_short ?? `Browse active hammock products from ${brand.brand_name}.`,
  });
}

export async function getBrandPageData(slug: string, searchParams: RawCatalogSearchParams): Promise<BrandPageData | null> {
  if (!process.env.DATABASE_URL) {
    return null;
  }

  const prisma = getPrismaClient();
  const brand = await prisma.brand.findUnique({
    where: { slug },
    select: {
      id: true,
      slug: true,
      brand_name: true,
      country: true,
      founded_year: true,
      description_short: true,
      description_long: true,
      positioning_class: true,
      handmade_vs_factory: true,
      primary_use_cases: true,
      primary_materials: true,
      price_band: true,
      shipping_regions: true,
      site_url: true,
      logo_url: true,
    },
  });

  if (!brand) {
    return null;
  }

  const basePath = `/brands/${slug}`;

  const [listing, activeProductsSummary] = await Promise.all([
    getCatalogPageData(searchParams, {
      basePath,
      extraWhere: { brand_id: brand.id },
    }),
    prisma.product.findMany({
      where: {
        status: EntityStatus.ACTIVE,
        brand_id: brand.id,
      },
      select: {
        primary_type: true,
        primary_use_case: true,
      },
      take: 300,
    }),
  ]);

  const primaryUseCases = toStringArray(brand.primary_use_cases);
  const primaryMaterials = toStringArray(brand.primary_materials);
  const shippingRegions = toStringArray(brand.shipping_regions);

  const whoItsFor = deriveWhoItsFor({
    positioningClass: brand.positioning_class,
    primaryUseCases,
    priceBand: brand.price_band,
  });

  const strengths = deriveStrengths({
    handmadeVsFactory: brand.handmade_vs_factory,
    priceBand: brand.price_band,
    primaryUseCases,
    primaryMaterials,
    activeProductCount: listing.totalCount,
  });

  const weaknesses = deriveWeaknesses({
    shippingRegions,
    activeProductCount: listing.totalCount,
    priceBand: brand.price_band,
    descriptionShort: brand.description_short,
  });

  const relatedLinks = buildRelatedLinks({
    brandSlug: brand.slug,
    products: activeProductsSummary.map((product) => ({
      primaryType: product.primary_type,
      primaryUseCase: product.primary_use_case,
    })),
  });

  return {
    slug: brand.slug,
    brandName: brand.brand_name,
    descriptionShort: brand.description_short,
    descriptionLong: brand.description_long,
    country: brand.country,
    foundedYear: brand.founded_year,
    positioningClass: brand.positioning_class,
    handmadeVsFactory: brand.handmade_vs_factory,
    priceBand: brand.price_band,
    shippingRegions,
    siteUrl: brand.site_url,
    logoUrl: brand.logo_url,
    whoItsFor,
    strengths,
    weaknesses,
    relatedLinks,
    listing,
  };
}

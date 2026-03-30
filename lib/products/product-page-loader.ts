import { EntityStatus, type Prisma } from "@prisma/client";

import { buildTrackedMerchantOutboundPath, buildTrackedProductOutboundPath } from "@/lib/outbound/links";
import { buildProductMetadata } from "@/lib/seo/metadata";
import { getPrismaClient } from "@/lib/server/prisma";

import { buildSpecs, buildWhyItStandsOut, extractStringArray, formatMoney, humanizeAvailability } from "./formatters";
import { resolveOutboundUrl } from "./outbound";
import type { ProductMerchantOption, ProductPageData, PublicProductMetadata, RelatedGuideCard, RelatedProductCard } from "./types";

type ProductWithRelations = Prisma.ProductGetPayload<{
  include: {
    brand: true;
    product_merchants: {
      include: {
        merchant: true;
      };
    };
  };
}>;

type RelatedProductCandidate = Prisma.ProductGetPayload<{
  include: {
    brand: true;
  };
}>;

function buildRelatedProductScore(current: ProductWithRelations, candidate: RelatedProductCandidate): number {
  let score = 0;

  if (candidate.primary_type === current.primary_type) {
    score += 4;
  }

  if (candidate.primary_use_case && current.primary_use_case && candidate.primary_use_case === current.primary_use_case) {
    score += 3;
  }

  if (candidate.price_band && current.price_band && candidate.price_band === current.price_band) {
    score += 2;
  }

  if (candidate.brand_id === current.brand_id) {
    score += 1;
  }

  return score;
}

async function loadRelatedProducts(current: ProductWithRelations): Promise<RelatedProductCard[]> {
  const prisma = getPrismaClient();
  const signals: Prisma.ProductWhereInput[] = [{ primary_type: current.primary_type }, { brand_id: current.brand_id }];

  if (current.primary_use_case) {
    signals.push({ primary_use_case: current.primary_use_case });
  }

  if (current.price_band) {
    signals.push({ price_band: current.price_band });
  }

  const candidates = await prisma.product.findMany({
    where: {
      status: EntityStatus.ACTIVE,
      NOT: { id: current.id },
      OR: signals,
    },
    include: {
      brand: true,
    },
    take: 24,
    orderBy: [{ data_quality_score: "desc" }, { updated_at: "desc" }, { slug: "asc" }],
  });

  const scored = candidates
    .map((candidate) => ({
      candidate,
      score: buildRelatedProductScore(current, candidate),
      quality: candidate.data_quality_score ? Number(candidate.data_quality_score) : 0,
    }))
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.quality !== a.quality) return b.quality - a.quality;
      return a.candidate.slug.localeCompare(b.candidate.slug);
    });

  let selected = scored.filter((entry) => entry.score > 0);

  if (selected.length === 0) {
    const fallback = await prisma.product.findMany({
      where: {
        status: EntityStatus.ACTIVE,
        NOT: { id: current.id },
      },
      include: {
        brand: true,
      },
      orderBy: [{ data_quality_score: "desc" }, { updated_at: "desc" }, { slug: "asc" }],
      take: 6,
    });

    selected = fallback.map((candidate) => ({
      candidate,
      score: 0,
      quality: candidate.data_quality_score ? Number(candidate.data_quality_score) : 0,
    }));
  }

  return selected.slice(0, 6).map((entry) => ({
    slug: entry.candidate.slug,
    productName: entry.candidate.product_name,
    brandName: entry.candidate.brand.brand_name,
    primaryType: entry.candidate.primary_type,
    primaryUseCase: entry.candidate.primary_use_case,
    shortVerdict: entry.candidate.short_verdict,
    imageUrl: entry.candidate.image_url_primary,
    priceBand: entry.candidate.price_band,
  }));
}

async function loadRelatedGuides(current: ProductWithRelations): Promise<RelatedGuideCard[]> {
  const prisma = getPrismaClient();
  const guideSignals = [current.primary_use_case, current.primary_type, current.material_primary]
    .filter((item): item is string => Boolean(item && item.trim().length > 0))
    .map((item) => item.trim());

  if (guideSignals.length === 0) {
    return [];
  }

  const clusterMatches = await prisma.guide.findMany({
    where: {
      status: EntityStatus.ACTIVE,
      topic_cluster: {
        in: guideSignals,
      },
    },
    orderBy: [{ priority: "desc" }, { updated_at: "desc" }, { slug: "asc" }],
    take: 4,
  });

  if (clusterMatches.length > 0) {
    return clusterMatches.map((guide) => ({ slug: guide.slug, title: guide.title, summary: guide.summary }));
  }

  const fallback = await prisma.guide.findMany({
    where: {
      status: EntityStatus.ACTIVE,
    },
    orderBy: [{ priority: "desc" }, { updated_at: "desc" }, { slug: "asc" }],
    take: 3,
  });

  return fallback.map((guide) => ({ slug: guide.slug, title: guide.title, summary: guide.summary }));
}

function mapMerchantOptions(product: ProductWithRelations): ProductMerchantOption[] {
  const options: ProductMerchantOption[] = [];

  for (const row of product.product_merchants) {
    if (row.merchant.status !== EntityStatus.ACTIVE) {
      continue;
    }

    const outboundUrl = resolveOutboundUrl({
      merchantProductUrl: row.merchant_product_url,
      merchantAffiliateUrl: row.affiliate_url,
      productAffiliateUrl: product.affiliate_url_primary,
    });

    if (!outboundUrl) {
      continue;
    }

    options.push({
      merchantName: row.merchant.merchant_name,
      merchantSlug: row.merchant.slug,
      merchantType: row.merchant.merchant_type,
      availabilityStatus: humanizeAvailability(row.availability_status),
      priceLabel: formatMoney(row.price, row.currency ?? product.currency),
      isPrimary: row.is_primary,
      outboundUrl,
      trackedOutboundPath: buildTrackedMerchantOutboundPath(product.slug, row.merchant.slug, {
        sourcePageType: "PRODUCT",
        sourcePageSlug: product.slug,
      }),
    });
  }

  options.sort((a, b) => {
      if (a.isPrimary !== b.isPrimary) {
        return a.isPrimary ? -1 : 1;
      }

      const aStock = a.availabilityStatus === "In Stock" ? 1 : 0;
      const bStock = b.availabilityStatus === "In Stock" ? 1 : 0;
      if (aStock !== bStock) {
        return bStock - aStock;
      }

      return a.merchantName.localeCompare(b.merchantName);
    });

  if (options.length > 0) {
    return options;
  }

  const fallbackUrl = resolveOutboundUrl({ productAffiliateUrl: product.affiliate_url_primary });

  if (!fallbackUrl) {
    return [];
  }

  return [
    {
      merchantName: product.brand.brand_name,
      merchantSlug: null,
      merchantType: "BRAND_STORE",
      availabilityStatus: "Unknown",
      priceLabel: null,
      isPrimary: true,
      outboundUrl: fallbackUrl,
      trackedOutboundPath: buildTrackedProductOutboundPath(product.slug, {
        sourcePageType: "PRODUCT",
        sourcePageSlug: product.slug,
      }),
    },
  ];
}

export async function getPublicProductMetadataBySlug(slug: string): Promise<PublicProductMetadata | null> {
  if (!process.env.DATABASE_URL) {
    return null;
  }

  const prisma = getPrismaClient();
  const product = await prisma.product.findUnique({
    where: { slug },
    select: {
      status: true,
      product_name: true,
      short_verdict: true,
      primary_type: true,
      primary_use_case: true,
      brand: {
        select: {
          brand_name: true,
        },
      },
    },
  });

  if (!product || product.status !== EntityStatus.ACTIVE) {
    return null;
  }

  const title = `${product.product_name} by ${product.brand.brand_name}`;
  const description =
    product.short_verdict ??
    `See specs, merchant options, and alternatives for this ${product.primary_type} hammock${
      product.primary_use_case ? ` for ${product.primary_use_case}` : ""
    }.`;

  return {
    title,
    description,
  };
}

export async function getProductPageMetadata(slug: string) {
  const meta = await getPublicProductMetadataBySlug(slug);

  if (!meta) {
    return buildProductMetadata({
      slug,
      title: `Product: ${slug}`,
      description: "Product page.",
    });
  }

  return buildProductMetadata({
    slug,
    title: meta.title,
    description: meta.description,
  });
}

export async function getProductPageDataBySlug(slug: string): Promise<ProductPageData | null> {
  if (!process.env.DATABASE_URL) {
    return null;
  }

  const prisma = getPrismaClient();
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      brand: true,
      product_merchants: {
        include: {
          merchant: true,
        },
      },
    },
  });

  if (!product || product.status !== EntityStatus.ACTIVE) {
    return null;
  }

  const merchantOptions = mapMerchantOptions(product);
  const relatedProducts = await loadRelatedProducts(product);
  const relatedGuides = await loadRelatedGuides(product);

  const pageData: ProductPageData = {
    slug: product.slug,
    productName: product.product_name,
    shortName: product.short_name,
    brand: {
      name: product.brand.brand_name,
      slug: product.brand.slug,
      country: product.brand.country,
      siteUrl: product.brand.site_url,
    },
    imageUrl: product.image_url_primary,
    imageUrls: extractStringArray(product.image_urls),
    shortVerdict: product.short_verdict,
    bestFor: extractStringArray(product.best_for),
    notFor: extractStringArray(product.not_for),
    pros: extractStringArray(product.pros),
    cons: extractStringArray(product.cons),
    whyItStandsOut: buildWhyItStandsOut(product),
    specs: buildSpecs(product),
    merchantOptions,
    primaryMerchant: merchantOptions.find((option) => option.isPrimary) ?? merchantOptions[0] ?? null,
    secondaryMerchants: merchantOptions.filter((option) => !option.isPrimary),
    relatedProducts,
    relatedGuides,
  };

  return pageData;
}

import type { Metadata } from "next";

import { buildAbsoluteUrl, buildCanonicalPath, getSiteUrl, type CanonicalPageType } from "./url";
export type { CanonicalPageType } from "./url";

export const PORTAL_SITE_NAME = "Hammock Discovery Portal";
export const PORTAL_BASE_DESCRIPTION =
  "Low-touch hammock discovery portal for products, brands, taxonomy exploration, and merchant redirects.";

interface BuildSeoMetadataInput {
  pageType: CanonicalPageType;
  title: string;
  description?: string;
  path: string;
  openGraphType?: "website" | "article";
}

export function buildSeoMetadata(input: BuildSeoMetadataInput): Metadata {
  const description = input.description ?? PORTAL_BASE_DESCRIPTION;
  const canonicalPath = buildCanonicalPath({ pageType: input.pageType, path: input.path });
  const canonicalUrl = buildAbsoluteUrl(canonicalPath);

  return {
    title: input.title,
    description,
    metadataBase: getSiteUrl(),
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: input.title,
      description,
      url: canonicalUrl,
      siteName: PORTAL_SITE_NAME,
      type: input.openGraphType ?? "website",
    },
    twitter: {
      card: "summary",
      title: input.title,
      description,
    },
  };
}

export function buildHomeMetadata(): Metadata {
  return buildSeoMetadata({
    pageType: "home",
    title: "Home",
    description: "Discover hammock options by intent, type, use case, and buying constraints.",
    path: "/",
  });
}

export function buildFinderMetadata(): Metadata {
  return buildSeoMetadata({
    pageType: "finder",
    title: "Hammock Finder",
    description: "Answer a short questionnaire and get ranked hammock recommendations with explainable reasoning.",
    path: "/finder",
  });
}

export function buildCatalogMetadata(): Metadata {
  return buildSeoMetadata({
    pageType: "catalog",
    title: "Catalog",
    description: "Browse active hammocks with URL-driven filters and sorting.",
    path: "/catalog",
  });
}

export function buildProductMetadata(input: { slug: string; title: string; description: string }): Metadata {
  return buildSeoMetadata({
    pageType: "product",
    title: input.title,
    description: input.description,
    path: `/products/${input.slug}`,
  });
}

export function buildBrandMetadata(input: { slug: string; title: string; description: string }): Metadata {
  return buildSeoMetadata({
    pageType: "brand",
    title: input.title,
    description: input.description,
    path: `/brands/${input.slug}`,
  });
}

export function buildTaxonomyMetadata(input: {
  family: "types" | "use-cases" | "materials" | "countries";
  slug: string;
  title: string;
  description: string;
}): Metadata {
  return buildSeoMetadata({
    pageType: "taxonomy",
    title: input.title,
    description: input.description,
    path: `/${input.family}/${input.slug}`,
  });
}

export function buildGuideMetadata(input: { slug: string; title: string; description: string }): Metadata {
  return buildSeoMetadata({
    pageType: "guide",
    title: input.title,
    description: input.description,
    path: `/guides/${input.slug}`,
    openGraphType: "article",
  });
}

export function buildBestMetadata(input: { slug: string; title: string; description: string }): Metadata {
  return buildSeoMetadata({
    pageType: "best",
    title: input.title,
    description: input.description,
    path: `/best/${input.slug}`,
  });
}

export function buildCompareMetadata(input: { slug: string; title: string; description: string }): Metadata {
  return buildSeoMetadata({
    pageType: "compare",
    title: input.title,
    description: input.description,
    path: `/compare/${input.slug}`,
  });
}

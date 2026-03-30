import { EntityStatus, type Prisma } from "@prisma/client";
import type { MetadataRoute } from "next";

import { slugifyTaxonomyValue } from "../taxonomy/slug";
import { getPrismaClient } from "../server/prisma";

import { buildAbsoluteUrl } from "./url";

type SitemapEntry = MetadataRoute.Sitemap[number];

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

function buildStaticEntries(): SitemapEntry[] {
  return [
    { url: buildAbsoluteUrl("/"), changeFrequency: "weekly", priority: 1 },
    { url: buildAbsoluteUrl("/finder"), changeFrequency: "weekly", priority: 0.9 },
    { url: buildAbsoluteUrl("/catalog"), changeFrequency: "daily", priority: 0.9 },
  ];
}

function addTaxonomyValue(store: Set<string>, value: string | null | undefined): void {
  if (!value) {
    return;
  }

  const slug = slugifyTaxonomyValue(value);
  if (slug.length > 0) {
    store.add(slug);
  }
}

export async function loadDynamicSitemapEntries(): Promise<SitemapEntry[]> {
  if (!process.env.DATABASE_URL) {
    return [];
  }

  const prisma = getPrismaClient();
  const products = await prisma.product.findMany({
    where: {
      status: EntityStatus.ACTIVE,
    },
    select: {
      slug: true,
      updated_at: true,
      primary_type: true,
      secondary_types: true,
      primary_use_case: true,
      secondary_use_cases: true,
      material_primary: true,
      material_secondary: true,
      origin_country: true,
      made_in_country: true,
      brand: {
        select: {
          slug: true,
        },
      },
    },
  });

  const entries: SitemapEntry[] = [];
  const seen = new Set<string>();
  const brandUpdated = new Map<string, Date>();

  const typeSlugs = new Set<string>();
  const useCaseSlugs = new Set<string>();
  const materialSlugs = new Set<string>();
  const countrySlugs = new Set<string>();

  for (const product of products) {
    const productUrl = buildAbsoluteUrl(`/products/${product.slug}`);
    if (!seen.has(productUrl)) {
      seen.add(productUrl);
      entries.push({
        url: productUrl,
        lastModified: product.updated_at,
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }

    const previousBrandUpdate = brandUpdated.get(product.brand.slug);
    if (!previousBrandUpdate || previousBrandUpdate < product.updated_at) {
      brandUpdated.set(product.brand.slug, product.updated_at);
    }

    addTaxonomyValue(typeSlugs, product.primary_type);
    for (const value of toStringArray(product.secondary_types)) {
      addTaxonomyValue(typeSlugs, value);
    }

    addTaxonomyValue(useCaseSlugs, product.primary_use_case);
    for (const value of toStringArray(product.secondary_use_cases)) {
      addTaxonomyValue(useCaseSlugs, value);
    }

    addTaxonomyValue(materialSlugs, product.material_primary);
    addTaxonomyValue(materialSlugs, product.material_secondary);
    addTaxonomyValue(countrySlugs, product.origin_country);
    addTaxonomyValue(countrySlugs, product.made_in_country);
  }

  for (const [brandSlug, lastModified] of brandUpdated.entries()) {
    const url = buildAbsoluteUrl(`/brands/${brandSlug}`);
    if (!seen.has(url)) {
      seen.add(url);
      entries.push({
        url,
        lastModified,
        changeFrequency: "weekly",
        priority: 0.7,
      });
    }
  }

  for (const typeSlug of typeSlugs) {
    const url = buildAbsoluteUrl(`/types/${typeSlug}`);
    if (!seen.has(url)) {
      seen.add(url);
      entries.push({ url, changeFrequency: "weekly", priority: 0.6 });
    }
  }

  for (const useCaseSlug of useCaseSlugs) {
    const url = buildAbsoluteUrl(`/use-cases/${useCaseSlug}`);
    if (!seen.has(url)) {
      seen.add(url);
      entries.push({ url, changeFrequency: "weekly", priority: 0.6 });
    }
  }

  for (const materialSlug of materialSlugs) {
    const url = buildAbsoluteUrl(`/materials/${materialSlug}`);
    if (!seen.has(url)) {
      seen.add(url);
      entries.push({ url, changeFrequency: "weekly", priority: 0.5 });
    }
  }

  for (const countrySlug of countrySlugs) {
    const url = buildAbsoluteUrl(`/countries/${countrySlug}`);
    if (!seen.has(url)) {
      seen.add(url);
      entries.push({ url, changeFrequency: "weekly", priority: 0.5 });
    }
  }

  return entries;
}

export async function loadSitemapEntries(): Promise<SitemapEntry[]> {
  const staticEntries = buildStaticEntries();
  const dynamicEntries = await loadDynamicSitemapEntries();
  return [...staticEntries, ...dynamicEntries];
}

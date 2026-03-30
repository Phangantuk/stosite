import type { Metadata } from "next";

import {
  PORTAL_BASE_DESCRIPTION,
  PORTAL_SITE_NAME,
  buildSeoMetadata,
  type CanonicalPageType,
} from "@/lib/seo/metadata";

export function buildPageMetadata(options: {
  title: string;
  description?: string;
  path?: string;
  pageType?: CanonicalPageType;
}): Metadata {
  return buildSeoMetadata({
    pageType: options.pageType ?? "generic",
    title: options.title,
    description: options.description,
    path: options.path ?? "/",
  });
}

export function buildDynamicMetadata(options: {
  familyTitle: string;
  slug: string;
  pathPrefix: string;
}): Metadata {
  const niceSlug = humanizeSlug(options.slug);
  const title = `${options.familyTitle}: ${niceSlug}`;
  const family = options.familyTitle.trim().toLowerCase();

  const pageType: CanonicalPageType =
    family.includes("guide")
      ? "guide"
      : family.includes("best")
        ? "best"
        : family.includes("compare")
          ? "compare"
          : family.includes("brand")
            ? "brand"
            : family.includes("type") || family.includes("use case") || family.includes("material") || family.includes("country")
              ? "taxonomy"
              : "generic";

  return buildPageMetadata({
    title,
    description: `Placeholder page for ${options.familyTitle.toLowerCase()} '${niceSlug}'.`,
    path: `${options.pathPrefix}/${options.slug}`,
    pageType,
  });
}

export function humanizeSlug(slug: string): string {
  return slug
    .split("-")
    .filter((part) => part.length > 0)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join(" ");
}

export { PORTAL_BASE_DESCRIPTION, PORTAL_SITE_NAME } from "@/lib/seo/metadata";

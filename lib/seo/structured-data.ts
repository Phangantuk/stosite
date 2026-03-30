import type { ProductPageData } from "../products/types";

import { buildAbsoluteUrl } from "./url";
import type { SeoBreadcrumbItem } from "./breadcrumbs";

type JsonLdRecord = Record<string, unknown>;

function toSchemaAvailability(availability: string): string | null {
  const normalized = availability.trim().toLowerCase();
  if (normalized === "in stock") return "https://schema.org/InStock";
  if (normalized === "out of stock") return "https://schema.org/OutOfStock";
  if (normalized === "preorder") return "https://schema.org/PreOrder";
  if (normalized === "discontinued") return "https://schema.org/Discontinued";
  return null;
}

export function buildBreadcrumbJsonLd(items: SeoBreadcrumbItem[]): JsonLdRecord | null {
  if (items.length === 0) {
    return null;
  }

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: buildAbsoluteUrl(item.path),
    })),
  };
}

export function buildProductJsonLd(product: ProductPageData): JsonLdRecord {
  const images = [product.imageUrl, ...product.imageUrls].filter((value): value is string => Boolean(value && value.trim().length > 0));

  const result: JsonLdRecord = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.productName,
    description: product.shortVerdict ?? undefined,
    brand: {
      "@type": "Brand",
      name: product.brand.name,
    },
    url: buildAbsoluteUrl(`/products/${product.slug}`),
    image: images.length > 0 ? images : undefined,
  };

  const primaryMerchant = product.primaryMerchant;
  if (primaryMerchant?.outboundUrl) {
    const offer: JsonLdRecord = {
      "@type": "Offer",
      url: primaryMerchant.outboundUrl,
    };

    const schemaAvailability = toSchemaAvailability(primaryMerchant.availabilityStatus);
    if (schemaAvailability) {
      offer.availability = schemaAvailability;
    }

    result.offers = offer;
  }

  return result;
}

export function buildGuideArticleJsonLd(input: {
  slug: string;
  title: string;
  description?: string | null;
  datePublished?: string | null;
  dateModified?: string | null;
}): JsonLdRecord {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: input.title,
    description: input.description ?? undefined,
    url: buildAbsoluteUrl(`/guides/${input.slug}`),
    datePublished: input.datePublished ?? undefined,
    dateModified: input.dateModified ?? undefined,
  };
}

import { describe, expect, it } from "vitest";

import { loadSitemapEntries } from "../../lib/seo/sitemap-loader";
import { buildProductJsonLd } from "../../lib/seo/structured-data";
import { buildCanonicalPath } from "../../lib/seo/url";
import type { ProductPageData } from "../../lib/products/types";

function makeProductData(overrides: Partial<ProductPageData> = {}): ProductPageData {
  return {
    slug: "trail-lite",
    productName: "Trail Lite Hammock",
    shortName: null,
    brand: {
      name: "NomadNest",
      slug: "nomadnest",
      country: "USA",
      siteUrl: "https://example.com",
    },
    imageUrl: "https://images.example.com/trail-lite.jpg",
    imageUrls: [],
    shortVerdict: "Lightweight and practical for mobile camping.",
    bestFor: [],
    notFor: [],
    pros: [],
    cons: [],
    whyItStandsOut: [],
    specs: [],
    merchantOptions: [],
    primaryMerchant: null,
    secondaryMerchants: [],
    relatedProducts: [],
    relatedGuides: [],
    ...overrides,
  };
}

describe("canonical URL rules", () => {
  it("strips query states for finder and catalog canonicals", () => {
    expect(buildCanonicalPath({ pageType: "finder", path: "/finder?run=1&priority=comfort" })).toBe("/finder");
    expect(buildCanonicalPath({ pageType: "catalog", path: "/catalog?type=camping-hammock&page=3" })).toBe("/catalog");
  });

  it("keeps normalized path for content pages", () => {
    expect(buildCanonicalPath({ pageType: "product", path: "/products/trail-lite?utm_source=x" })).toBe("/products/trail-lite");
  });
});

describe("sitemap rules", () => {
  it("includes core static pages and excludes /go routes", async () => {
    const previousDbUrl = process.env.DATABASE_URL;
    delete process.env.DATABASE_URL;

    const entries = await loadSitemapEntries();
    const urls = entries.map((entry) => entry.url);

    expect(urls.some((url) => url.endsWith("/"))).toBe(true);
    expect(urls.some((url) => url.endsWith("/finder"))).toBe(true);
    expect(urls.some((url) => url.endsWith("/catalog"))).toBe(true);
    expect(urls.some((url) => url.includes("/go/"))).toBe(false);

    if (previousDbUrl) {
      process.env.DATABASE_URL = previousDbUrl;
    }
  });
});

describe("product schema helper", () => {
  it("builds conservative product schema without fake ratings", () => {
    const schema = buildProductJsonLd(
      makeProductData({
        primaryMerchant: {
          merchantName: "Nomad Shop",
          merchantSlug: "nomad-shop",
          merchantType: "BRAND_STORE",
          availabilityStatus: "In Stock",
          priceLabel: null,
          isPrimary: true,
          outboundUrl: "https://merchant.example.com/trail-lite",
          trackedOutboundPath: "/go/trail-lite/nomad-shop",
        },
      }),
    );

    expect(schema["@type"]).toBe("Product");
    expect(schema.name).toBe("Trail Lite Hammock");
    expect(schema.brand).toEqual({ "@type": "Brand", name: "NomadNest" });
    expect(schema).not.toHaveProperty("aggregateRating");
    expect(schema).not.toHaveProperty("review");
  });
});

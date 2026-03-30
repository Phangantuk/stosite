import { AvailabilityStatus, EntityStatus, SourcePageType } from "@prisma/client";
import { describe, expect, it } from "vitest";

import { buildClickEventData } from "../../lib/outbound/click-logger";
import { resolveOutboundFromRecord } from "../../lib/outbound/resolver";
import { parseOutboundSourceAttribution } from "../../lib/outbound/source-attribution";

function makeProduct(overrides: Record<string, unknown> = {}) {
  return {
    productId: "p1",
    productSlug: "trail-lite",
    productStatus: EntityStatus.ACTIVE,
    affiliateUrlPrimary: null,
    merchants: [],
    ...overrides,
  };
}

function makeMerchant(overrides: Record<string, unknown> = {}) {
  return {
    merchantId: "m1",
    merchantSlug: "shop-one",
    merchantStatus: EntityStatus.ACTIVE,
    isPrimary: false,
    availabilityStatus: AvailabilityStatus.UNKNOWN,
    affiliateUrl: null,
    merchantProductUrl: "https://merchant.example.com/p/trail-lite",
    ...overrides,
  };
}

describe("resolveOutboundFromRecord", () => {
  it("resolves primary merchant first for /go/[productSlug]", () => {
    const result = resolveOutboundFromRecord({
      product: makeProduct({
        merchants: [
          makeMerchant({ merchantId: "m2", merchantSlug: "secondary-shop", isPrimary: false }),
          makeMerchant({ merchantId: "m1", merchantSlug: "primary-shop", isPrimary: true }),
        ],
      }),
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.target.merchantSlug).toBe("primary-shop");
      expect(result.target.reason).toBe("primary_merchant");
    }
  });

  it("resolves merchant-specific route to requested merchant", () => {
    const result = resolveOutboundFromRecord({
      product: makeProduct({
        merchants: [makeMerchant({ merchantSlug: "alpha-shop" }), makeMerchant({ merchantSlug: "beta-shop" })],
      }),
      merchantSlug: "beta-shop",
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.target.merchantSlug).toBe("beta-shop");
      expect(result.target.reason).toBe("requested_merchant");
    }
  });

  it("falls back to product affiliate when merchant options are missing", () => {
    const result = resolveOutboundFromRecord({
      product: makeProduct({
        affiliateUrlPrimary: "https://brand.example.com/affiliate/trail-lite",
      }),
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.target.merchantId).toBeNull();
      expect(result.target.reason).toBe("product_affiliate");
    }
  });

  it("rejects non-public products", () => {
    const result = resolveOutboundFromRecord({
      product: makeProduct({
        productStatus: EntityStatus.ARCHIVED,
        merchants: [makeMerchant({ isPrimary: true })],
      }),
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.failure).toBe("non_public");
    }
  });
});

describe("source attribution parsing", () => {
  it("parses valid source attribution", () => {
    const parsed = parseOutboundSourceAttribution(
      new URLSearchParams({
        source_page_type: "finder",
        source_page_slug: "quick-match-v1",
      }),
    );

    expect(parsed.sourcePageType).toBe(SourcePageType.FINDER);
    expect(parsed.sourcePageSlug).toBe("quick-match-v1");
  });

  it("falls back safely for invalid source attribution", () => {
    const parsed = parseOutboundSourceAttribution(
      new URLSearchParams({
        source_page_type: "evil<script>",
        source_page_slug: "<bad slug>",
      }),
    );

    expect(parsed.sourcePageType).toBe(SourcePageType.OTHER);
    expect(parsed.sourcePageSlug).toBe("badslug");
  });
});

describe("buildClickEventData", () => {
  it("builds click payload when merchant is available", () => {
    const payload = buildClickEventData({
      productId: "p1",
      merchantId: "m1",
      clickTargetUrl: "https://merchant.example.com/p/trail-lite",
      source: {
        sourcePageType: SourcePageType.PRODUCT,
        sourcePageSlug: "trail-lite",
      },
    });

    expect(payload).toEqual({
      product_id: "p1",
      merchant_id: "m1",
      source_page_type: SourcePageType.PRODUCT,
      source_page_slug: "trail-lite",
      click_target_url: "https://merchant.example.com/p/trail-lite",
    });
  });

  it("returns null payload when merchant is missing", () => {
    const payload = buildClickEventData({
      productId: "p1",
      merchantId: null,
      clickTargetUrl: "https://brand.example.com/affiliate/trail-lite",
      source: {
        sourcePageType: SourcePageType.OTHER,
        sourcePageSlug: null,
      },
    });

    expect(payload).toBeNull();
  });
});

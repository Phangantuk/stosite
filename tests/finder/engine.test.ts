import { describe, expect, it } from "vitest";

import { runFinderEngineWithProducts } from "../../lib/finder/engine";
import type { FinderProductRecord } from "../../lib/finder/types";

function makeProduct(overrides: Partial<FinderProductRecord>): FinderProductRecord {
  const id = overrides.id ?? overrides.slug ?? crypto.randomUUID();
  const slug = overrides.slug ?? `product-${id}`;
  const productName = overrides.product_name ?? slug;

  return {
    id,
    slug,
    status: "ACTIVE",
    product_name: productName,
    short_name: null,
    brand_name: "Test Brand",
    brand_slug: "test-brand",
    primary_type: "general-hammock",
    secondary_types: [],
    primary_use_case: null,
    secondary_use_cases: [],
    material_primary: null,
    material_secondary: null,
    sleeper_capacity: 1,
    stand_required: false,
    stand_included: false,
    stand_compatible: false,
    requires_trees: true,
    bug_net: false,
    integrated_bug_net: false,
    weather_resistant: false,
    fast_dry: false,
    indoor_outdoor: "BOTH",
    handmade: false,
    artisan_made: false,
    price_band: null,
    score_comfort: 6,
    score_portability: 6,
    score_overall: 6,
    data_quality_score: 7,
    features: [],
    short_verdict: "Solid all-round hammock.",
    image_url_primary: "https://example.com/hammock.jpg",
    currency: "USD",
    price_min: 120,
    price_max: 180,
    ...overrides,
  };
}

const fixtureProducts: FinderProductRecord[] = [
  makeProduct({
    id: "p1",
    slug: "trail-lite",
    product_name: "Trail Lite Hammock",
    brand_name: "NomadNest",
    brand_slug: "nomadnest",
    primary_type: "backpacking-hammock",
    secondary_types: ["travel-hammock", "gathered-end-hammock"],
    primary_use_case: "camping backpacking travel",
    secondary_use_cases: ["hiking", "trail"],
    material_primary: "nylon",
    sleeper_capacity: 1,
    requires_trees: true,
    stand_compatible: false,
    stand_included: false,
    weather_resistant: true,
    fast_dry: true,
    indoor_outdoor: "OUTDOOR",
    price_band: "budget",
    score_comfort: 6,
    score_portability: 9,
    score_overall: 8,
    data_quality_score: 8,
    price_min: 79,
    price_max: 99,
  }),
  makeProduct({
    id: "p2",
    slug: "backyard-cloud",
    product_name: "Backyard Cloud Hammock",
    brand_name: "LushLoft",
    brand_slug: "lushloft",
    primary_type: "quilted-hammock",
    secondary_types: ["spreader-bar-hammock", "backyard-hammock"],
    primary_use_case: "backyard garden comfort",
    secondary_use_cases: ["family", "lounging"],
    material_primary: "cotton",
    sleeper_capacity: 2,
    stand_included: true,
    stand_compatible: true,
    requires_trees: false,
    indoor_outdoor: "BOTH",
    price_band: "premium",
    score_comfort: 9,
    score_portability: 4,
    score_overall: 8,
    data_quality_score: 9,
    price_min: 249,
    price_max: 299,
  }),
  makeProduct({
    id: "p3",
    slug: "apartment-cotton",
    product_name: "Apartment Cotton Hammock",
    brand_name: "CasaSwing",
    brand_slug: "casaswing",
    primary_type: "brazilian-hammock",
    secondary_types: ["fabric-hammock", "hammock-chair"],
    primary_use_case: "apartment indoor relaxation",
    material_primary: "organic cotton",
    sleeper_capacity: 1,
    stand_compatible: true,
    requires_trees: false,
    indoor_outdoor: "INDOOR",
    price_band: "mid-range",
    score_comfort: 8,
    score_portability: 5,
    score_overall: 7,
    data_quality_score: 8,
    price_min: 139,
    price_max: 169,
  }),
  makeProduct({
    id: "p4",
    slug: "stand-nomad",
    product_name: "Stand Nomad Hammock",
    brand_name: "NomadNest",
    brand_slug: "nomadnest",
    primary_type: "camping-hammock",
    secondary_types: ["stand-compatible-hammock", "freestanding-hammock"],
    primary_use_case: "camping travel stand setup",
    material_primary: "polyester",
    sleeper_capacity: 2,
    stand_included: true,
    stand_compatible: true,
    requires_trees: false,
    bug_net: true,
    integrated_bug_net: true,
    weather_resistant: true,
    fast_dry: true,
    indoor_outdoor: "BOTH",
    price_band: "mid-range",
    score_comfort: 7,
    score_portability: 7,
    score_overall: 7,
    data_quality_score: 8,
    price_min: 159,
    price_max: 209,
  }),
  makeProduct({
    id: "p5",
    slug: "bug-shield-pro",
    product_name: "Bug Shield Pro",
    brand_name: "TrailLine",
    brand_slug: "trailline",
    primary_type: "camping-hammock",
    secondary_types: ["backpacking-hammock", "travel-hammock"],
    primary_use_case: "camping hiking outdoor",
    secondary_use_cases: ["trail"],
    material_primary: "nylon",
    sleeper_capacity: 1,
    requires_trees: true,
    bug_net: true,
    integrated_bug_net: true,
    weather_resistant: true,
    fast_dry: true,
    indoor_outdoor: "OUTDOOR",
    price_band: "premium",
    score_comfort: 7,
    score_portability: 8,
    score_overall: 8,
    data_quality_score: 8,
    price_min: 179,
    price_max: 229,
  }),
  makeProduct({
    id: "p6",
    slug: "archived-superstar",
    status: "ARCHIVED",
    product_name: "Archived Superstar",
    primary_type: "travel-hammock",
    primary_use_case: "camping backpacking travel",
    score_comfort: 10,
    score_portability: 10,
    score_overall: 10,
    data_quality_score: 10,
  }),
];

describe("runFinderEngineWithProducts", () => {
  it("prioritizes camping + portability scenarios", () => {
    const result = runFinderEngineWithProducts({
      answers: {
        use_locations: ["camping", "backpacking"],
        who_for: "one-person",
        has_trees: "yes",
        need_stand: "no",
        priority: "portability",
        budget: "not_sure",
        natural_materials: "no_preference",
        outdoor_features: "not_sure",
      },
      products: fixtureProducts,
    });

    expect(result.best_overall?.productSlug).toBe("trail-lite");
    expect(result.best_travel?.productSlug).toBe("trail-lite");
    expect(result.ranked_products.some((entry) => entry.productSlug === "archived-superstar")).toBe(false);
  });

  it("prioritizes backyard comfort for two-person usage", () => {
    const result = runFinderEngineWithProducts({
      answers: {
        use_locations: ["backyard", "garden"],
        who_for: "two-person",
        has_trees: "yes",
        need_stand: "open_to_both",
        priority: "comfort",
        budget: "premium",
        natural_materials: "no_preference",
        outdoor_features: "none",
      },
      products: fixtureProducts,
    });

    expect(result.best_overall?.productSlug).toBe("backyard-cloud");
    expect(result.best_comfort?.productSlug).toBe("backyard-cloud");
    expect(result.best_budget?.productSlug).toBe("backyard-cloud");
  });

  it("boosts indoor natural-material matches", () => {
    const result = runFinderEngineWithProducts({
      answers: {
        use_locations: ["indoor", "apartment"],
        who_for: "one-person",
        has_trees: "not_sure",
        need_stand: "open_to_both",
        priority: "comfort",
        budget: "mid-range",
        natural_materials: "yes",
        outdoor_features: ["none"],
      },
      products: fixtureProducts,
    });

    expect(result.best_overall?.productSlug).toBe("apartment-cotton");
    expect(result.ranked_products[0]?.buckets.material_preference_match).toBeGreaterThan(0);
  });

  it("excludes products that cannot satisfy no-tree + stand-needed constraints", () => {
    const result = runFinderEngineWithProducts({
      answers: {
        use_locations: ["camping"],
        who_for: "two-person",
        has_trees: "no",
        need_stand: "yes",
        priority: "balance",
        budget: "mid-range",
        natural_materials: "no_preference",
        outdoor_features: "not_sure",
      },
      products: fixtureProducts,
    });

    const rankedSlugs = result.ranked_products.map((entry) => entry.productSlug);

    expect(rankedSlugs).toContain("stand-nomad");
    expect(rankedSlugs).not.toContain("trail-lite");
    expect(rankedSlugs).not.toContain("bug-shield-pro");
    expect(result.stand_fallback?.productSlug).toBe("backyard-cloud");
  });

  it("rewards bug-net requirement for outdoor users", () => {
    const result = runFinderEngineWithProducts({
      answers: {
        use_locations: ["camping", "hiking"],
        who_for: "one-person",
        has_trees: "yes",
        need_stand: "no",
        priority: "balance",
        budget: "premium",
        natural_materials: "no_preference",
        outdoor_features: ["bug_net", "weather_resistance"],
      },
      products: fixtureProducts,
    });

    expect(result.best_overall?.productSlug).toBe("bug-shield-pro");
    expect(result.ranked_products[0]?.buckets.feature_match).toBeGreaterThan(10);
  });
});

import { type Prisma } from "@prisma/client";

import { getPrismaClient } from "../server/prisma";

import { deriveIdealTypeCandidates } from "./derive-ideal-types";
import { normalizeFinderAnswers } from "./normalize-answers";
import { scoreFinderProducts } from "./scoring";
import type {
  FinderAnswerInput,
  FinderProductRecord,
  FinderProductScore,
  FinderResultPayload,
  FinderResultSlot,
} from "./types";

function toStringArray(value: Prisma.JsonValue | null): string[] {
  if (!value) {
    return [];
  }

  if (Array.isArray(value)) {
    return value
      .map((item) => (typeof item === "string" ? item.trim() : ""))
      .filter((item) => item.length > 0);
  }

  if (typeof value === "string") {
    return [value.trim()].filter((item) => item.length > 0);
  }

  return [];
}

function toNumber(value: Prisma.Decimal | null): number | null {
  if (!value) {
    return null;
  }

  return Number(value);
}

function toSlot(product: FinderProductScore | null, reason: string): FinderResultSlot | null {
  if (!product) {
    return null;
  }

  return {
    productSlug: product.productSlug,
    score: product.finalScore,
    reason,
  };
}

function buildReasoningSummary(input: {
  answers: ReturnType<typeof normalizeFinderAnswers>;
  topProduct: FinderProductScore | null;
  idealTypes: ReturnType<typeof deriveIdealTypeCandidates>;
}): string {
  const primaryType = input.idealTypes[0]?.type ?? "general-purpose hammock";

  const intro = `Top type signal: ${primaryType.replace(/-/g, " ")}.`;

  if (!input.topProduct) {
    return `${intro} No active products currently satisfy the selected constraints.`;
  }

  const topReason = input.topProduct.reasoning[0] ?? "Overall score balance across requested priorities.";

  return `${intro} Recommended ${input.topProduct.productName} because it best matched ${input.answers.priority} priority, setup constraints, and use-case signals. ${topReason}`;
}

function buildGuideHints(answers: ReturnType<typeof normalizeFinderAnswers>): string[] {
  const hints: string[] = [];

  if (answers.use_locations.some((location) => ["camping", "backpacking", "hiking", "travel"].includes(location))) {
    hints.push("backpacking hammock setup and packing");
  }

  if (answers.use_locations.some((location) => ["backyard", "garden", "glamping"].includes(location))) {
    hints.push("backyard hammock comfort setup");
  }

  if (answers.use_locations.some((location) => ["apartment", "indoor"].includes(location))) {
    hints.push("indoor hammock anchoring and safety");
  }

  if (answers.need_stand === "yes" || answers.has_trees === "no") {
    hints.push("hammock stand compatibility and safety");
  }

  if (answers.outdoor_features.includes("bug_net") || answers.outdoor_features.includes("weather_resistance")) {
    hints.push("bug net and weather protection setup");
  }

  if (answers.who_for !== "one-person") {
    hints.push("hammock sizing for couples and family use");
  }

  if (answers.natural_materials === "yes") {
    hints.push("natural material hammock care guide");
  }

  return Array.from(new Set(hints)).slice(0, 5);
}

function chooseBestBudget(
  ranked: FinderProductScore[],
  budget: ReturnType<typeof normalizeFinderAnswers>["budget"],
): FinderProductScore | null {
  if (ranked.length === 0) {
    return null;
  }

  if (budget === "not_sure") {
    return null;
  }

  const budgetPositive = ranked.find((entry) => entry.buckets.budget_match > 0);
  if (budgetPositive) {
    return budgetPositive;
  }

  if (budget === "budget") {
    const withPrice = ranked
      .filter((entry) => entry.product.price_min !== null)
      .sort((a, b) => (a.product.price_min ?? Number.MAX_SAFE_INTEGER) - (b.product.price_min ?? Number.MAX_SAFE_INTEGER));
    return withPrice[0] ?? null;
  }

  return ranked[0] ?? null;
}

function chooseBestComfort(ranked: FinderProductScore[]): FinderProductScore | null {
  return (
    [...ranked]
      .sort((a, b) => {
        const aComfort = a.product.score_comfort ?? 0;
        const bComfort = b.product.score_comfort ?? 0;
        if (bComfort !== aComfort) return bComfort - aComfort;
        return b.finalScore - a.finalScore;
      })
      .at(0) ?? null
  );
}

function chooseBestTravel(ranked: FinderProductScore[], useLocations: ReturnType<typeof normalizeFinderAnswers>["use_locations"]): FinderProductScore | null {
  const isTravelRelevant = useLocations.some((location) => ["backpacking", "hiking", "travel"].includes(location));

  if (!isTravelRelevant) {
    return null;
  }

  return (
    [...ranked]
      .sort((a, b) => {
        const aPortability = a.product.score_portability ?? 0;
        const bPortability = b.product.score_portability ?? 0;
        if (bPortability !== aPortability) return bPortability - aPortability;
        return b.finalScore - a.finalScore;
      })
      .at(0) ?? null
  );
}

function chooseStandFallback(
  products: FinderProductRecord[],
  answers: ReturnType<typeof normalizeFinderAnswers>,
): FinderProductRecord | null {
  const standRelevant = answers.need_stand === "yes" || answers.has_trees === "no";
  if (!standRelevant) {
    return null;
  }

  const candidates = products
    .filter((product) => product.status === "ACTIVE")
    .filter((product) => product.stand_included || product.stand_compatible || product.requires_trees === false)
    .sort((a, b) => {
      const aOverall = a.score_overall ?? 0;
      const bOverall = b.score_overall ?? 0;
      if (bOverall !== aOverall) return bOverall - aOverall;
      const aQuality = a.data_quality_score ?? 0;
      const bQuality = b.data_quality_score ?? 0;
      if (bQuality !== aQuality) return bQuality - aQuality;
      return a.slug.localeCompare(b.slug);
    });

  return candidates[0] ?? null;
}

export function runFinderEngineWithProducts(input: {
  answers: FinderAnswerInput;
  products: FinderProductRecord[];
}): FinderResultPayload {
  const normalized = normalizeFinderAnswers(input.answers);
  const idealTypes = deriveIdealTypeCandidates(normalized);
  const ranked = scoreFinderProducts({
    products: input.products,
    answers: normalized,
    idealTypes,
  }).slice(0, 20);

  const bestOverall = ranked[0] ?? null;
  const bestBudget = chooseBestBudget(ranked, normalized.budget);
  const bestComfort = chooseBestComfort(ranked);
  const bestTravel = chooseBestTravel(ranked, normalized.use_locations);
  const standFallbackProduct = chooseStandFallback(input.products, normalized);

  const standFallback: FinderResultSlot | null = standFallbackProduct
    ? {
        productSlug: standFallbackProduct.slug,
        score: standFallbackProduct.score_overall ?? 0,
        reason: "Fallback stand-friendly option based on stand compatibility signals.",
      }
    : null;

  return {
    normalized_answers: normalized,
    ideal_type_candidates: idealTypes,
    ranked_products: ranked,
    best_overall: toSlot(bestOverall, "Highest overall finder score across all weighted buckets."),
    best_budget: toSlot(bestBudget, "Best alignment with the selected budget target."),
    best_comfort: toSlot(bestComfort, "Highest comfort-oriented profile among ranked products."),
    best_travel: toSlot(bestTravel, "Top portability-forward option for travel-focused scenarios."),
    stand_fallback: standFallback,
    reasoning_summary: buildReasoningSummary({
      answers: normalized,
      topProduct: bestOverall,
      idealTypes,
    }),
    related_guide_topic_hints: buildGuideHints(normalized),
  };
}

export async function loadFinderProductRecordsFromDb(): Promise<FinderProductRecord[]> {
  if (!process.env.DATABASE_URL) {
    return [];
  }

  const prisma = getPrismaClient();

  const products = await prisma.product.findMany({
    where: {
      status: "ACTIVE",
    },
    include: {
      brand: {
        select: {
          brand_name: true,
          slug: true,
        },
      },
    },
  });

  return products.map((product) => ({
    id: product.id,
    slug: product.slug,
    status: product.status,
    product_name: product.product_name,
    short_name: product.short_name,
    brand_name: product.brand.brand_name,
    brand_slug: product.brand.slug,
    primary_type: product.primary_type,
    secondary_types: toStringArray(product.secondary_types),
    primary_use_case: product.primary_use_case,
    secondary_use_cases: toStringArray(product.secondary_use_cases),
    material_primary: product.material_primary,
    material_secondary: product.material_secondary,
    sleeper_capacity: product.sleeper_capacity,
    stand_required: product.stand_required,
    stand_included: product.stand_included,
    stand_compatible: product.stand_compatible,
    requires_trees: product.requires_trees,
    bug_net: product.bug_net,
    integrated_bug_net: product.integrated_bug_net,
    weather_resistant: product.weather_resistant,
    fast_dry: product.fast_dry,
    indoor_outdoor: product.indoor_outdoor,
    handmade: product.handmade,
    artisan_made: product.artisan_made,
    price_band: product.price_band,
    score_comfort: toNumber(product.score_comfort),
    score_portability: toNumber(product.score_portability),
    score_overall: toNumber(product.score_overall),
    data_quality_score: toNumber(product.data_quality_score),
    features: toStringArray(product.features),
    short_verdict: product.short_verdict,
    image_url_primary: product.image_url_primary,
    currency: product.currency,
    price_min: toNumber(product.price_min),
    price_max: toNumber(product.price_max),
  }));
}

export async function runFinderEngine(answers: FinderAnswerInput): Promise<FinderResultPayload> {
  const products = await loadFinderProductRecordsFromDb();
  return runFinderEngineWithProducts({ answers, products });
}

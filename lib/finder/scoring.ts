import type {
  FinderAnswers,
  FinderProductRecord,
  FinderProductScore,
  FinderScoreBuckets,
  IdealTypeCandidate,
} from "./types";

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function normalizeText(value: string | null): string {
  return (value ?? "").trim().toLowerCase();
}

function hasAnyToken(haystack: string, needles: string[]): boolean {
  return needles.some((needle) => haystack.includes(needle));
}

function average(values: Array<number | null>): number {
  const valid = values.filter((entry): entry is number => typeof entry === "number" && Number.isFinite(entry));
  if (valid.length === 0) {
    return 0;
  }

  return valid.reduce((sum, value) => sum + value, 0) / valid.length;
}

function budgetTargetBands(budget: FinderAnswers["budget"]): string[] {
  switch (budget) {
    case "budget":
      return ["budget", "entry", "low"];
    case "mid-range":
      return ["mid", "mid-range", "midrange"];
    case "premium":
      return ["premium"];
    case "luxury":
      return ["luxury", "premium"];
    case "not_sure":
    default:
      return [];
  }
}

function getUseCaseKeywords(location: FinderAnswers["use_locations"][number]): string[] {
  switch (location) {
    case "camping":
      return ["camp", "outdoor", "trail"];
    case "backpacking":
      return ["backpack", "ultralight", "portable", "travel"];
    case "hiking":
      return ["hike", "trail", "portable"];
    case "backyard":
      return ["backyard", "lounge", "comfort", "garden"];
    case "garden":
      return ["garden", "lounge", "comfort"];
    case "beach":
      return ["beach", "travel", "quick"];
    case "apartment":
      return ["apartment", "indoor", "chair"];
    case "indoor":
      return ["indoor", "chair", "fabric", "comfort"];
    case "travel":
      return ["travel", "portable", "compact"];
    case "family":
      return ["family", "double", "wide"];
    case "couple":
      return ["double", "couple", "wide"];
    case "kids":
      return ["family", "safe", "fabric"];
    case "glamping":
      return ["comfort", "luxury", "quilted"];
    default:
      return [];
  }
}

function estimateCapacityTarget(whoFor: FinderAnswers["who_for"]): number {
  if (whoFor === "family-size") {
    return 3;
  }

  if (whoFor === "two-person") {
    return 2;
  }

  return 1;
}

function isNaturalMaterial(product: FinderProductRecord): boolean {
  const material = `${normalizeText(product.material_primary)} ${normalizeText(product.material_secondary)}`;
  return hasAnyToken(material, ["cotton", "canvas", "hemp", "linen", "organic", "bamboo"]);
}

function isSyntheticMaterial(product: FinderProductRecord): boolean {
  const material = `${normalizeText(product.material_primary)} ${normalizeText(product.material_secondary)}`;
  return hasAnyToken(material, ["nylon", "polyester", "parachute", "synthetic"]);
}

function scoreUseCaseMatch(product: FinderProductRecord, answers: FinderAnswers): number {
  const searchable = [
    normalizeText(product.primary_use_case),
    normalizeText(product.primary_type),
    ...product.secondary_use_cases.map((entry) => normalizeText(entry)),
  ].join(" ");

  let score = 0;

  for (const location of answers.use_locations) {
    const keywords = getUseCaseKeywords(location);
    if (hasAnyToken(searchable, keywords)) {
      score += 3;
    }
  }

  if (answers.use_locations.some((entry) => ["apartment", "indoor"].includes(entry))) {
    if (product.indoor_outdoor === "INDOOR" || product.indoor_outdoor === "BOTH") {
      score += 3;
    } else if (product.indoor_outdoor === "OUTDOOR") {
      score -= 2;
    }
  }

  if (answers.use_locations.some((entry) => ["camping", "backpacking", "hiking", "beach", "travel"].includes(entry))) {
    if (product.indoor_outdoor === "OUTDOOR" || product.indoor_outdoor === "BOTH") {
      score += 3;
    }
  }

  return clamp(score, -6, 20);
}

function scoreTypeMatch(product: FinderProductRecord, idealTypes: IdealTypeCandidate[]): number {
  const searchable = [
    normalizeText(product.primary_type),
    ...product.secondary_types.map((entry) => normalizeText(entry)),
  ].join(" ");

  let score = 0;

  for (const candidate of idealTypes) {
    const key = candidate.type.toLowerCase().replace(/_/g, "-");
    const normalizedKey = key.replace(/-hammock$/, "");

    if (searchable.includes(key) || searchable.includes(normalizedKey)) {
      score += Math.max(2, Math.round(candidate.score * 0.4));
    }
  }

  return clamp(score, 0, 24);
}

function scoreCapacityMatch(product: FinderProductRecord, answers: FinderAnswers): number {
  const target = estimateCapacityTarget(answers.who_for);

  if (product.sleeper_capacity === null) {
    return -1;
  }

  if (product.sleeper_capacity >= target) {
    if (answers.who_for === "one-person" && product.sleeper_capacity > 1) {
      return 4;
    }

    return 10;
  }

  if (answers.who_for === "family-size" && product.sleeper_capacity < 2) {
    return -10;
  }

  if (answers.who_for === "two-person" && product.sleeper_capacity < 2) {
    return -8;
  }

  return -3;
}

function standFriendly(product: FinderProductRecord): boolean {
  return product.stand_included === true || product.stand_compatible === true || product.requires_trees === false;
}

function applyHardExclusion(product: FinderProductRecord, answers: FinderAnswers): string | null {
  if (answers.need_stand === "yes" && !standFriendly(product)) {
    return "Stand is required but product does not appear stand-friendly.";
  }

  if (answers.has_trees === "no" && product.requires_trees === true) {
    return "No trees available but product requires tree anchors.";
  }

  return null;
}

function scoreStandMatch(product: FinderProductRecord, answers: FinderAnswers): number {
  let score = 0;

  if (answers.need_stand === "yes") {
    if (product.stand_included) score += 12;
    else if (product.stand_compatible) score += 8;
    else if (product.requires_trees === false) score += 6;
    else score -= 10;
  }

  if (answers.need_stand === "no") {
    if (product.requires_trees === true || product.stand_required === false) {
      score += 4;
    }
  }

  if (answers.has_trees === "no") {
    if (product.requires_trees === false || product.stand_compatible || product.stand_included) {
      score += 6;
    } else {
      score -= 12;
    }
  }

  return clamp(score, -16, 18);
}

function scorePriorityMatch(product: FinderProductRecord, answers: FinderAnswers): number {
  const comfort = product.score_comfort ?? 6;
  const portability = product.score_portability ?? 6;
  const overall = product.score_overall ?? (average([product.score_comfort, product.score_portability]) || 6);

  if (answers.priority === "comfort") {
    return clamp(Math.round((comfort - 5) * 2), -6, 14);
  }

  if (answers.priority === "portability") {
    return clamp(Math.round((portability - 5) * 2), -6, 14);
  }

  return clamp(Math.round((overall - 5) * 1.5), -4, 10);
}

function scoreBudgetMatch(product: FinderProductRecord, answers: FinderAnswers): number {
  if (answers.budget === "not_sure") {
    return 0;
  }

  const band = normalizeText(product.price_band);
  if (!band) {
    return -1;
  }

  const targets = budgetTargetBands(answers.budget);
  if (targets.some((target) => band.includes(target))) {
    return 8;
  }

  if (answers.budget === "budget" && (band.includes("luxury") || band.includes("premium"))) {
    return -6;
  }

  if (answers.budget === "luxury" && band.includes("budget")) {
    return -4;
  }

  return -2;
}

function scoreMaterialPreference(product: FinderProductRecord, answers: FinderAnswers): number {
  if (answers.natural_materials === "no_preference") {
    return 0;
  }

  const natural = isNaturalMaterial(product);
  const synthetic = isSyntheticMaterial(product);

  if (answers.natural_materials === "yes") {
    if (natural) return 8;
    if (synthetic && answers.priority !== "portability") return -5;
    if (synthetic && answers.priority === "portability") return -2;
    return 0;
  }

  if (synthetic) return 4;
  if (natural) return -2;
  return 0;
}

function scoreFeatureMatch(product: FinderProductRecord, answers: FinderAnswers): number {
  let score = 0;

  if (answers.outdoor_features.includes("none") || answers.outdoor_features.includes("not_sure")) {
    return 0;
  }

  if (answers.outdoor_features.includes("bug_net")) {
    if (product.integrated_bug_net) score += 8;
    else if (product.bug_net) score += 6;
    else score -= 5;
  }

  if (answers.outdoor_features.includes("weather_resistance")) {
    if (product.weather_resistant) score += 5;
    else score -= 3;
  }

  if (answers.outdoor_features.includes("fast_dry")) {
    if (product.fast_dry) score += 5;
    else score -= 3;
  }

  return clamp(score, -12, 18);
}

function computeQualityMultiplier(product: FinderProductRecord): number {
  const quality = product.data_quality_score ?? 6;
  const normalized = clamp(quality, 0, 10);
  return Number((0.9 + normalized * 0.02).toFixed(3));
}

function sumBuckets(buckets: FinderScoreBuckets): number {
  return (
    buckets.use_case_match +
    buckets.type_match +
    buckets.capacity_match +
    buckets.stand_match +
    buckets.priority_match +
    buckets.budget_match +
    buckets.material_preference_match +
    buckets.feature_match
  );
}

function buildReasoning(buckets: FinderScoreBuckets, answers: FinderAnswers): string[] {
  const reasons: string[] = [];

  if (buckets.type_match > 0) {
    reasons.push("Type alignment with derived ideal hammock categories.");
  }

  if (buckets.use_case_match > 0) {
    reasons.push("Use-case alignment with selected environments.");
  }

  if (buckets.capacity_match > 0) {
    reasons.push("Capacity fit for selected user size.");
  }

  if (buckets.stand_match > 0) {
    reasons.push("Stand and anchor compatibility supports setup constraints.");
  }

  if (answers.outdoor_features.length > 0 && buckets.feature_match > 0) {
    reasons.push("Outdoor feature preferences are matched.");
  }

  if (buckets.priority_match > 0) {
    reasons.push(`Priority weighting favored ${answers.priority}-oriented models.`);
  }

  if (buckets.material_preference_match > 0) {
    reasons.push("Material preferences are reflected in this recommendation.");
  }

  if (buckets.budget_match > 0) {
    reasons.push("Price band is aligned with budget intent.");
  }

  return reasons.slice(0, 4);
}

export function scoreFinderProducts(input: {
  products: FinderProductRecord[];
  answers: FinderAnswers;
  idealTypes: IdealTypeCandidate[];
}): FinderProductScore[] {
  const scores: FinderProductScore[] = [];

  for (const product of input.products) {
    if (product.status !== "ACTIVE") {
      continue;
    }

    const exclusionReason = applyHardExclusion(product, input.answers);

    const buckets: FinderScoreBuckets = {
      use_case_match: scoreUseCaseMatch(product, input.answers),
      type_match: scoreTypeMatch(product, input.idealTypes),
      capacity_match: scoreCapacityMatch(product, input.answers),
      stand_match: scoreStandMatch(product, input.answers),
      priority_match: scorePriorityMatch(product, input.answers),
      budget_match: scoreBudgetMatch(product, input.answers),
      material_preference_match: scoreMaterialPreference(product, input.answers),
      feature_match: scoreFeatureMatch(product, input.answers),
    };

    const baseScore = sumBuckets(buckets);
    const qualityMultiplier = computeQualityMultiplier(product);
    const finalScore = Number((baseScore * qualityMultiplier).toFixed(2));

    scores.push({
      productId: product.id,
      productSlug: product.slug,
      productName: product.product_name,
      brandName: product.brand_name,
      finalScore,
      baseScore,
      qualityMultiplier,
      excluded: exclusionReason !== null,
      exclusionReason,
      buckets,
      reasoning: buildReasoning(buckets, input.answers),
      product,
    });
  }

  return scores
    .filter((entry) => !entry.excluded)
    .sort((a, b) => {
      if (b.finalScore !== a.finalScore) return b.finalScore - a.finalScore;
      if (b.baseScore !== a.baseScore) return b.baseScore - a.baseScore;
      return a.productSlug.localeCompare(b.productSlug);
    });
}

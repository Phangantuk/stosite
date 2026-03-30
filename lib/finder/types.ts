export const FINDER_QUESTION_IDS = [
  "use_locations",
  "who_for",
  "has_trees",
  "need_stand",
  "priority",
  "budget",
  "natural_materials",
  "outdoor_features",
] as const;

export type FinderQuestionId = (typeof FINDER_QUESTION_IDS)[number];

export type FinderUseLocation =
  | "camping"
  | "backpacking"
  | "hiking"
  | "backyard"
  | "garden"
  | "beach"
  | "apartment"
  | "indoor"
  | "travel"
  | "family"
  | "couple"
  | "kids"
  | "glamping";

export type FinderWhoFor = "one-person" | "two-person" | "family-size";
export type FinderHasTrees = "yes" | "no" | "not_sure";
export type FinderNeedStand = "yes" | "no" | "open_to_both";
export type FinderPriority = "comfort" | "balance" | "portability";
export type FinderBudget = "budget" | "mid-range" | "premium" | "luxury" | "not_sure";
export type FinderNaturalMaterials = "yes" | "no" | "no_preference";
export type FinderOutdoorFeature = "bug_net" | "weather_resistance" | "fast_dry" | "none" | "not_sure";

export interface FinderAnswers {
  use_locations: FinderUseLocation[];
  who_for: FinderWhoFor;
  has_trees: FinderHasTrees;
  need_stand: FinderNeedStand;
  priority: FinderPriority;
  budget: FinderBudget;
  natural_materials: FinderNaturalMaterials;
  outdoor_features: FinderOutdoorFeature[];
}

export interface FinderQuestionOption<TValue extends string> {
  value: TValue;
  label: string;
}

export interface FinderQuestionConfig<TValue extends string> {
  id: FinderQuestionId;
  label: string;
  type: "single" | "multi";
  options: FinderQuestionOption<TValue>[];
}

export type FinderQuestionnaireConfig = [
  FinderQuestionConfig<FinderUseLocation>,
  FinderQuestionConfig<FinderWhoFor>,
  FinderQuestionConfig<FinderHasTrees>,
  FinderQuestionConfig<FinderNeedStand>,
  FinderQuestionConfig<FinderPriority>,
  FinderQuestionConfig<FinderBudget>,
  FinderQuestionConfig<FinderNaturalMaterials>,
  FinderQuestionConfig<FinderOutdoorFeature>,
];

export type FinderPublicStatus = "ACTIVE" | "DRAFT" | "INACTIVE" | "ARCHIVED";

export interface FinderProductRecord {
  id: string;
  slug: string;
  status: FinderPublicStatus;
  product_name: string;
  short_name: string | null;
  brand_name: string;
  brand_slug: string;
  primary_type: string;
  secondary_types: string[];
  primary_use_case: string | null;
  secondary_use_cases: string[];
  material_primary: string | null;
  material_secondary: string | null;
  sleeper_capacity: number | null;
  stand_required: boolean | null;
  stand_included: boolean | null;
  stand_compatible: boolean | null;
  requires_trees: boolean | null;
  bug_net: boolean | null;
  integrated_bug_net: boolean | null;
  weather_resistant: boolean | null;
  fast_dry: boolean | null;
  indoor_outdoor: "INDOOR" | "OUTDOOR" | "BOTH" | null;
  handmade: boolean | null;
  artisan_made: boolean | null;
  price_band: string | null;
  score_comfort: number | null;
  score_portability: number | null;
  score_overall: number | null;
  data_quality_score: number | null;
  features: string[];
  short_verdict: string | null;
  image_url_primary: string | null;
  currency: string | null;
  price_min: number | null;
  price_max: number | null;
}

export interface IdealTypeCandidate {
  type: string;
  score: number;
  reasons: string[];
}

export interface FinderScoreBuckets {
  use_case_match: number;
  type_match: number;
  capacity_match: number;
  stand_match: number;
  priority_match: number;
  budget_match: number;
  material_preference_match: number;
  feature_match: number;
}

export interface FinderProductScore {
  productId: string;
  productSlug: string;
  productName: string;
  brandName: string;
  finalScore: number;
  baseScore: number;
  qualityMultiplier: number;
  excluded: boolean;
  exclusionReason: string | null;
  buckets: FinderScoreBuckets;
  reasoning: string[];
  product: FinderProductRecord;
}

export interface FinderResultSlot {
  productSlug: string;
  score: number;
  reason: string;
}

export interface FinderResultPayload {
  normalized_answers: FinderAnswers;
  ideal_type_candidates: IdealTypeCandidate[];
  ranked_products: FinderProductScore[];
  best_overall: FinderResultSlot | null;
  best_budget: FinderResultSlot | null;
  best_comfort: FinderResultSlot | null;
  best_travel: FinderResultSlot | null;
  stand_fallback: FinderResultSlot | null;
  reasoning_summary: string;
  related_guide_topic_hints: string[];
}

export type FinderAnswerInput = Partial<
  Omit<FinderAnswers, "use_locations" | "outdoor_features"> & {
    use_locations: FinderUseLocation | FinderUseLocation[];
    outdoor_features: FinderOutdoorFeature | FinderOutdoorFeature[];
  }
>;

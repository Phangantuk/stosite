import type {
  FinderAnswerInput,
  FinderAnswers,
  FinderBudget,
  FinderNaturalMaterials,
  FinderNeedStand,
  FinderOutdoorFeature,
  FinderPriority,
  FinderUseLocation,
  FinderWhoFor,
} from "./types";

const USE_LOCATIONS: FinderUseLocation[] = [
  "camping",
  "backpacking",
  "hiking",
  "backyard",
  "garden",
  "beach",
  "apartment",
  "indoor",
  "travel",
  "family",
  "couple",
  "kids",
  "glamping",
];

const WHO_FOR_VALUES: FinderWhoFor[] = ["one-person", "two-person", "family-size"];
const HAS_TREES_VALUES: FinderAnswers["has_trees"][] = ["yes", "no", "not_sure"];
const NEED_STAND_VALUES: FinderNeedStand[] = ["yes", "no", "open_to_both"];
const PRIORITY_VALUES: FinderPriority[] = ["comfort", "balance", "portability"];
const BUDGET_VALUES: FinderBudget[] = ["budget", "mid-range", "premium", "luxury", "not_sure"];
const NATURAL_VALUES: FinderNaturalMaterials[] = ["yes", "no", "no_preference"];
const OUTDOOR_FEATURE_VALUES: FinderOutdoorFeature[] = ["bug_net", "weather_resistance", "fast_dry", "none", "not_sure"];

function toArray<T>(value: T | T[] | undefined): T[] {
  if (Array.isArray(value)) {
    return value;
  }

  if (value === undefined) {
    return [];
  }

  return [value];
}

function normalizeSingle<T extends string>(value: unknown, allowed: T[], fallback: T): T {
  if (typeof value !== "string") {
    return fallback;
  }

  const normalized = value.trim().toLowerCase() as T;
  return allowed.includes(normalized) ? normalized : fallback;
}

function normalizeMulti<T extends string>(value: unknown, allowed: T[], fallback: T[]): T[] {
  const normalizedItems: T[] = [];
  const rawItems = toArray(value as T | T[] | undefined);

  for (const rawItem of rawItems) {
    if (typeof rawItem !== "string") {
      continue;
    }

    const normalizedItem = rawItem.trim().toLowerCase() as T;
    if (allowed.includes(normalizedItem)) {
      normalizedItems.push(normalizedItem);
    }
  }

  if (normalizedItems.length === 0) {
    return [...fallback];
  }

  return Array.from(new Set(normalizedItems));
}

function normalizeOutdoorFeatures(input: unknown): FinderOutdoorFeature[] {
  const values = normalizeMulti(input, OUTDOOR_FEATURE_VALUES, ["not_sure"]);

  if (values.includes("none") && values.length > 1) {
    return values.filter((entry) => entry !== "none");
  }

  if (values.includes("not_sure") && values.length > 1) {
    return values.filter((entry) => entry !== "not_sure");
  }

  return values;
}

export function normalizeFinderAnswers(input: FinderAnswerInput): FinderAnswers {
  const use_locations = normalizeMulti(input.use_locations, USE_LOCATIONS, ["camping"]);

  return {
    use_locations,
    who_for: normalizeSingle(input.who_for, WHO_FOR_VALUES, "one-person"),
    has_trees: normalizeSingle(input.has_trees, HAS_TREES_VALUES, "not_sure"),
    need_stand: normalizeSingle(input.need_stand, NEED_STAND_VALUES, "open_to_both"),
    priority: normalizeSingle(input.priority, PRIORITY_VALUES, "balance"),
    budget: normalizeSingle(input.budget, BUDGET_VALUES, "not_sure"),
    natural_materials: normalizeSingle(input.natural_materials, NATURAL_VALUES, "no_preference"),
    outdoor_features: normalizeOutdoorFeatures(input.outdoor_features),
  };
}

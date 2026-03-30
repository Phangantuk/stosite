import type {
  FinderQuestionnaireConfig,
  FinderOutdoorFeature,
  FinderUseLocation,
} from "./types";

const useLocationOptions: Array<{ value: FinderUseLocation; label: string }> = [
  { value: "camping", label: "Camping" },
  { value: "backpacking", label: "Backpacking" },
  { value: "hiking", label: "Hiking" },
  { value: "backyard", label: "Backyard" },
  { value: "garden", label: "Garden" },
  { value: "beach", label: "Beach" },
  { value: "apartment", label: "Apartment" },
  { value: "indoor", label: "Indoor" },
  { value: "travel", label: "Travel" },
  { value: "family", label: "Family" },
  { value: "couple", label: "Couple" },
  { value: "kids", label: "Kids" },
  { value: "glamping", label: "Glamping" },
];

const outdoorFeatureOptions: Array<{ value: FinderOutdoorFeature; label: string }> = [
  { value: "bug_net", label: "Bug Net" },
  { value: "weather_resistance", label: "Weather Resistance" },
  { value: "fast_dry", label: "Fast Dry" },
  { value: "none", label: "None" },
  { value: "not_sure", label: "Not Sure" },
];

export const FINDER_QUESTIONNAIRE: FinderQuestionnaireConfig = [
  {
    id: "use_locations",
    label: "Where will you use the hammock?",
    type: "multi",
    options: useLocationOptions,
  },
  {
    id: "who_for",
    label: "Who is it for?",
    type: "single",
    options: [
      { value: "one-person", label: "One Person" },
      { value: "two-person", label: "Two Person" },
      { value: "family-size", label: "Family Size" },
    ],
  },
  {
    id: "has_trees",
    label: "Do you have trees or anchor points?",
    type: "single",
    options: [
      { value: "yes", label: "Yes" },
      { value: "no", label: "No" },
      { value: "not_sure", label: "Not Sure" },
    ],
  },
  {
    id: "need_stand",
    label: "Do you need a stand?",
    type: "single",
    options: [
      { value: "yes", label: "Yes" },
      { value: "no", label: "No" },
      { value: "open_to_both", label: "Open To Both" },
    ],
  },
  {
    id: "priority",
    label: "What matters most?",
    type: "single",
    options: [
      { value: "comfort", label: "Comfort" },
      { value: "balance", label: "Balance" },
      { value: "portability", label: "Portability" },
    ],
  },
  {
    id: "budget",
    label: "What is your budget?",
    type: "single",
    options: [
      { value: "budget", label: "Budget" },
      { value: "mid-range", label: "Mid Range" },
      { value: "premium", label: "Premium" },
      { value: "luxury", label: "Luxury" },
      { value: "not_sure", label: "Not Sure" },
    ],
  },
  {
    id: "natural_materials",
    label: "Do natural materials matter?",
    type: "single",
    options: [
      { value: "yes", label: "Yes" },
      { value: "no", label: "No" },
      { value: "no_preference", label: "No Preference" },
    ],
  },
  {
    id: "outdoor_features",
    label: "Do you need outdoor functionality?",
    type: "multi",
    options: outdoorFeatureOptions,
  },
];

export const FINDER_CONFIG_VERSION = "v1";

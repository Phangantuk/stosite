import type {
  FinderAnswerInput as EngineFinderAnswerInput,
  FinderBudget,
  FinderHasTrees,
  FinderNaturalMaterials,
  FinderNeedStand,
  FinderOutdoorFeature,
  FinderPriority,
  FinderQuestionId,
  FinderUseLocation,
  FinderWhoFor,
} from "./types";

export type FinderFormQuestionId = FinderQuestionId;

export interface FinderFormValues {
  use_locations: FinderUseLocation[];
  who_for: FinderWhoFor | null;
  has_trees: FinderHasTrees | null;
  need_stand: FinderNeedStand | null;
  priority: FinderPriority | null;
  budget: FinderBudget | null;
  natural_materials: FinderNaturalMaterials | null;
  outdoor_features: FinderOutdoorFeature[];
}

export type FinderAnswerInput = EngineFinderAnswerInput;

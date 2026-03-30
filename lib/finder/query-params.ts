import { FINDER_QUESTIONNAIRE } from "./config";
import type {
  FinderAnswerInput,
  FinderFormQuestionId,
  FinderFormValues,
} from "./ui-types";
import type { FinderOutdoorFeature, FinderUseLocation } from "./types";

export type RawFinderSearchParams = Record<string, string | string[] | undefined>;

export interface FinderQueryState {
  submitted: boolean;
  sessionKey: string | null;
  formValues: FinderFormValues;
  validationErrors: string[];
  canRunEngine: boolean;
}

const QUESTION_LABEL_BY_ID = new Map<FinderFormQuestionId, string>(
  FINDER_QUESTIONNAIRE.map((question) => [question.id as FinderFormQuestionId, question.label]),
);

const OPTION_SET_BY_ID = new Map<FinderFormQuestionId, Set<string>>(
  FINDER_QUESTIONNAIRE.map((question) => [question.id as FinderFormQuestionId, new Set(question.options.map((option) => option.value))]),
);

function firstParam(input: string | string[] | undefined): string | null {
  if (Array.isArray(input)) {
    return input[0] ?? null;
  }

  return input ?? null;
}

function listParam(input: string | string[] | undefined): string[] {
  if (Array.isArray(input)) {
    return input;
  }

  if (typeof input === "string") {
    return [input];
  }

  return [];
}

function normalizeValue(value: string): string {
  return value.trim().toLowerCase();
}

function parseSingleValue<T extends string>(questionId: FinderFormQuestionId, rawValue: string | null): T | null {
  if (!rawValue) {
    return null;
  }

  const normalized = normalizeValue(rawValue);
  const allowed = OPTION_SET_BY_ID.get(questionId);
  if (!allowed || !allowed.has(normalized)) {
    return null;
  }

  return normalized as T;
}

function parseMultiValue<T extends string>(questionId: FinderFormQuestionId, rawValues: string[]): T[] {
  const allowed = OPTION_SET_BY_ID.get(questionId);
  if (!allowed) {
    return [];
  }

  const normalized = rawValues
    .map((value) => normalizeValue(value))
    .filter((value) => value.length > 0 && allowed.has(value));

  return Array.from(new Set(normalized)) as T[];
}

function parseSessionKey(rawValue: string | null): string | null {
  if (!rawValue) {
    return null;
  }

  const sanitized = rawValue.trim().slice(0, 80);
  if (sanitized.length === 0) {
    return null;
  }

  return sanitized.replace(/[^a-zA-Z0-9:_-]/g, "");
}

function requiredLabel(questionId: FinderFormQuestionId): string {
  return QUESTION_LABEL_BY_ID.get(questionId) ?? questionId;
}

function validateFormValues(values: FinderFormValues): string[] {
  const errors: string[] = [];

  if (values.use_locations.length === 0) {
    errors.push(`${requiredLabel("use_locations")} is required.`);
  }

  if (!values.who_for) {
    errors.push(`${requiredLabel("who_for")} is required.`);
  }

  if (!values.has_trees) {
    errors.push(`${requiredLabel("has_trees")} is required.`);
  }

  if (!values.need_stand) {
    errors.push(`${requiredLabel("need_stand")} is required.`);
  }

  if (!values.priority) {
    errors.push(`${requiredLabel("priority")} is required.`);
  }

  if (!values.budget) {
    errors.push(`${requiredLabel("budget")} is required.`);
  }

  if (!values.natural_materials) {
    errors.push(`${requiredLabel("natural_materials")} is required.`);
  }

  if (values.outdoor_features.length === 0) {
    errors.push(`${requiredLabel("outdoor_features")} is required.`);
  }

  return errors;
}

export function parseFinderQuery(raw: RawFinderSearchParams): FinderQueryState {
  const submitted = normalizeValue(firstParam(raw.run) ?? "") === "1";

  const formValues: FinderFormValues = {
    use_locations: parseMultiValue<FinderUseLocation>("use_locations", listParam(raw.use_locations)),
    who_for: parseSingleValue("who_for", firstParam(raw.who_for)),
    has_trees: parseSingleValue("has_trees", firstParam(raw.has_trees)),
    need_stand: parseSingleValue("need_stand", firstParam(raw.need_stand)),
    priority: parseSingleValue("priority", firstParam(raw.priority)),
    budget: parseSingleValue("budget", firstParam(raw.budget)),
    natural_materials: parseSingleValue("natural_materials", firstParam(raw.natural_materials)),
    outdoor_features: parseMultiValue<FinderOutdoorFeature>("outdoor_features", listParam(raw.outdoor_features)),
  };

  const validationErrors = submitted ? validateFormValues(formValues) : [];

  return {
    submitted,
    sessionKey: parseSessionKey(firstParam(raw.session)),
    formValues,
    validationErrors,
    canRunEngine: submitted && validationErrors.length === 0,
  };
}

export function toFinderAnswerInput(values: FinderFormValues): FinderAnswerInput {
  return {
    use_locations: values.use_locations,
    who_for: values.who_for ?? undefined,
    has_trees: values.has_trees ?? undefined,
    need_stand: values.need_stand ?? undefined,
    priority: values.priority ?? undefined,
    budget: values.budget ?? undefined,
    natural_materials: values.natural_materials ?? undefined,
    outdoor_features: values.outdoor_features,
  };
}

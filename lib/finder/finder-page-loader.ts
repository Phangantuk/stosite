import { randomUUID } from "crypto";
import type { Prisma } from "@prisma/client";

import { FINDER_QUESTIONNAIRE } from "./config";
import { runFinderEngine } from "./engine";
import { FINDER_EVENT_TYPES, trackFinderEvent } from "./events";
import { parseFinderQuery, toFinderAnswerInput, type RawFinderSearchParams } from "./query-params";
import type { FinderResultPayload } from "./types";
import type { FinderFormValues } from "./ui-types";

export interface FinderPageData {
  questionnaire: typeof FINDER_QUESTIONNAIRE;
  sessionKey: string;
  submitted: boolean;
  formValues: FinderFormValues;
  validationErrors: string[];
  result: FinderResultPayload | null;
}

function buildResultEventJson(result: FinderResultPayload) {
  return {
    best_overall: result.best_overall,
    best_budget: result.best_budget,
    best_comfort: result.best_comfort,
    best_travel: result.best_travel,
    stand_fallback: result.stand_fallback,
    ideal_type_candidates: result.ideal_type_candidates.slice(0, 3),
    ranked_product_slugs: result.ranked_products.slice(0, 10).map((entry) => entry.productSlug),
  };
}

function toInputJsonValue(value: unknown): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}

export async function getFinderPageData(raw: RawFinderSearchParams = {}): Promise<FinderPageData> {
  const queryState = parseFinderQuery(raw);
  const sessionKey = queryState.sessionKey ?? randomUUID();

  if (!queryState.submitted) {
    await trackFinderEvent({
      sessionKey,
      eventType: FINDER_EVENT_TYPES.started,
    });

    return {
      questionnaire: FINDER_QUESTIONNAIRE,
      sessionKey,
      submitted: false,
      formValues: queryState.formValues,
      validationErrors: [],
      result: null,
    };
  }

  if (!queryState.canRunEngine) {
    return {
      questionnaire: FINDER_QUESTIONNAIRE,
      sessionKey,
      submitted: true,
      formValues: queryState.formValues,
      validationErrors: queryState.validationErrors,
      result: null,
    };
  }

  const answersInput = toFinderAnswerInput(queryState.formValues);
  const result = await runFinderEngine(answersInput);

  await Promise.all([
    trackFinderEvent({
      sessionKey,
      eventType: FINDER_EVENT_TYPES.submitted,
      answersJson: toInputJsonValue(answersInput),
    }),
    trackFinderEvent({
      sessionKey,
      eventType: FINDER_EVENT_TYPES.viewed,
      answersJson: toInputJsonValue(result.normalized_answers),
      resultsJson: toInputJsonValue(buildResultEventJson(result)),
    }),
  ]);

  return {
    questionnaire: FINDER_QUESTIONNAIRE,
    sessionKey,
    submitted: true,
    formValues: queryState.formValues,
    validationErrors: [],
    result,
  };
}

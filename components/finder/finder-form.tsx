import type { FinderQuestionnaireConfig } from "@/lib/finder/types";
import type { FinderFormValues } from "@/lib/finder/ui-types";

interface FinderFormProps {
  questionnaire: FinderQuestionnaireConfig;
  formValues: FinderFormValues;
  sessionKey: string;
  validationErrors: string[];
}

function selectedSingleValue(values: FinderFormValues, questionId: keyof FinderFormValues): string | null {
  const value = values[questionId];
  return typeof value === "string" ? value : null;
}

function selectedMultiValues(values: FinderFormValues, questionId: keyof FinderFormValues): Set<string> {
  const value = values[questionId];
  if (!Array.isArray(value)) {
    return new Set<string>();
  }

  return new Set<string>(value);
}

export function FinderForm({ questionnaire, formValues, sessionKey, validationErrors }: FinderFormProps) {
  return (
    <section className="rounded-xl border border-portal-border bg-white p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Hammock Finder</h2>
          <p className="mt-1 text-sm text-portal-text/75">Answer a few questions and get ranked, explainable recommendations.</p>
        </div>
        <a href="/finder" className="text-sm text-portal-accent hover:underline">
          Start Over
        </a>
      </div>

      {validationErrors.length > 0 ? (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          <p className="font-semibold">Please complete the required answers:</p>
          <ul className="mt-2 list-disc pl-5">
            {validationErrors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <form action="/finder" method="GET" className="space-y-4">
        <input type="hidden" name="run" value="1" />
        <input type="hidden" name="session" value={sessionKey} />

        {questionnaire.map((question) => {
          const selectedSingle = selectedSingleValue(formValues, question.id);
          const selectedMulti = selectedMultiValues(formValues, question.id);

          return (
            <fieldset key={question.id} className="rounded-lg border border-portal-border/80 p-4">
              <legend className="px-1 text-sm font-semibold text-portal-text">{question.label}</legend>
              <div className="mt-3 grid gap-2 md:grid-cols-2">
                {question.options.map((option) => {
                  const optionId = `${question.id}-${option.value}`;

                  if (question.type === "single") {
                    return (
                      <label key={option.value} htmlFor={optionId} className="flex cursor-pointer items-start gap-2 rounded-md border border-portal-border/70 p-2">
                        <input
                          id={optionId}
                          type="radio"
                          name={question.id}
                          value={option.value}
                          required
                          defaultChecked={selectedSingle === option.value}
                          className="mt-0.5"
                        />
                        <span className="text-sm text-portal-text/85">{option.label}</span>
                      </label>
                    );
                  }

                  return (
                    <label key={option.value} htmlFor={optionId} className="flex cursor-pointer items-start gap-2 rounded-md border border-portal-border/70 p-2">
                      <input
                        id={optionId}
                        type="checkbox"
                        name={question.id}
                        value={option.value}
                        defaultChecked={selectedMulti.has(option.value)}
                        className="mt-0.5"
                      />
                      <span className="text-sm text-portal-text/85">{option.label}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          );
        })}

        <div className="flex items-center justify-between gap-3 pt-1">
          <p className="text-xs text-portal-text/60">All questions are required for a reliable recommendation.</p>
          <button type="submit" className="rounded-md bg-portal-accent px-4 py-2 text-sm font-medium text-white hover:bg-portal-text">
            Get Recommendations
          </button>
        </div>
      </form>
    </section>
  );
}

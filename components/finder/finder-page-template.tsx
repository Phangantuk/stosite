import type { FinderPageData } from "@/lib/finder/finder-page-loader";

import { FinderForm } from "./finder-form";
import { FinderResults } from "./finder-results";

interface FinderPageTemplateProps {
  data: FinderPageData;
}

export function FinderPageTemplate({ data }: FinderPageTemplateProps) {
  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-portal-border bg-white p-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-portal-text/60">Finder</p>
        <h1 className="mt-2 text-2xl font-semibold">Find Your Best-Fit Hammock</h1>
        <p className="mt-2 max-w-3xl text-sm text-portal-text/75">
          This engine infers ideal hammock types from your setup and priorities, then ranks active products with deterministic scoring.
        </p>
      </section>

      <FinderForm
        questionnaire={data.questionnaire}
        formValues={data.formValues}
        sessionKey={data.sessionKey}
        validationErrors={data.validationErrors}
      />

      {data.result ? <FinderResults result={data.result} /> : null}
    </div>
  );
}

import Link from "next/link";

import { humanizeSlug } from "@/lib/metadata";
import type { FinderResultPayload, FinderResultSlot } from "@/lib/finder/types";

interface FinderResultsProps {
  result: FinderResultPayload;
}

interface SlotCardProps {
  title: string;
  slot: FinderResultSlot | null;
}

function SlotCard({ title, slot }: SlotCardProps) {
  if (!slot) {
    return (
      <article className="rounded-lg border border-portal-border/80 bg-white p-4">
        <h3 className="text-sm font-semibold text-portal-text">{title}</h3>
        <p className="mt-2 text-sm text-portal-text/70">Not available for this answer set.</p>
      </article>
    );
  }

  return (
    <article className="rounded-lg border border-portal-border/80 bg-white p-4">
      <h3 className="text-sm font-semibold text-portal-text">{title}</h3>
      <p className="mt-2 text-sm font-medium text-portal-text">{humanizeSlug(slot.productSlug)}</p>
      <p className="mt-1 text-xs text-portal-text/70">Score: {slot.score.toFixed(2)}</p>
      <p className="mt-2 text-sm text-portal-text/75">{slot.reason}</p>
      <Link href={`/products/${slot.productSlug}`} className="mt-3 inline-block text-sm font-medium text-portal-accent hover:underline">
        View Product
      </Link>
    </article>
  );
}

export function FinderResults({ result }: FinderResultsProps) {
  const topType = result.ideal_type_candidates[0] ?? null;
  const shortlist = result.ranked_products.slice(0, 6);
  const lowConfidence = result.ranked_products[0] ? result.ranked_products[0].finalScore < 8 : false;

  if (result.ranked_products.length === 0) {
    return (
      <section className="rounded-xl border border-portal-border bg-white p-5">
        <h2 className="text-lg font-semibold">No Strong Matches Yet</h2>
        <p className="mt-2 text-sm text-portal-text/75">
          We could not find active products that fit your setup constraints. Try broadening answers like stand needs, use location, or budget.
        </p>
        <div className="mt-3">
          <a href="/finder" className="text-sm font-medium text-portal-accent hover:underline">
            Reset Finder Answers
          </a>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-portal-border bg-white p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-portal-text/60">Recommendation Summary</p>
        <h2 className="mt-2 text-xl font-semibold">Your Best-Fit Hammock Picks</h2>
        <p className="mt-2 text-sm text-portal-text/80">{result.reasoning_summary}</p>
        {lowConfidence ? (
          <p className="mt-2 text-sm text-amber-700">Confidence is limited for this answer set. Adjust one or two answers for stronger matches.</p>
        ) : null}
      </section>

      {topType ? (
        <section className="rounded-xl border border-portal-border bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-portal-text/60">Ideal Type</p>
          <h3 className="mt-2 text-lg font-semibold">{humanizeSlug(topType.type)}</h3>
          <p className="mt-1 text-sm text-portal-text/70">Type score: {topType.score}</p>
          {topType.reasons.length > 0 ? (
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-portal-text/80">
              {topType.reasons.slice(0, 3).map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          ) : null}
        </section>
      ) : null}

      <section className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        <SlotCard title="Best Overall" slot={result.best_overall} />
        <SlotCard title="Best Budget" slot={result.best_budget} />
        <SlotCard title="Best Comfort" slot={result.best_comfort} />
        {result.best_travel ? <SlotCard title="Best Travel" slot={result.best_travel} /> : null}
        {result.stand_fallback ? <SlotCard title="Stand Fallback" slot={result.stand_fallback} /> : null}
      </section>

      <section className="rounded-xl border border-portal-border bg-white p-5">
        <h3 className="text-base font-semibold">Ranked Shortlist</h3>
        <div className="mt-3 grid gap-3">
          {shortlist.map((entry) => (
            <article key={entry.productSlug} className="rounded-lg border border-portal-border/80 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-base font-semibold">{entry.productName}</h4>
                  <p className="text-sm text-portal-text/70">{entry.brandName}</p>
                </div>
                <p className="text-sm font-medium text-portal-text/80">Score {entry.finalScore.toFixed(2)}</p>
              </div>
              {entry.product.short_verdict ? <p className="mt-2 text-sm text-portal-text/80">{entry.product.short_verdict}</p> : null}
              {entry.reasoning.length > 0 ? (
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-portal-text/75">
                  {entry.reasoning.slice(0, 2).map((reason) => (
                    <li key={reason}>{reason}</li>
                  ))}
                </ul>
              ) : null}
              <div className="mt-3">
                <Link href={`/products/${entry.productSlug}`} className="text-sm font-medium text-portal-accent hover:underline">
                  View Product Details
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {result.related_guide_topic_hints.length > 0 ? (
        <section className="rounded-xl border border-portal-border bg-white p-5">
          <h3 className="text-base font-semibold">Related Guide Topics</h3>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-portal-text/80">
            {result.related_guide_topic_hints.map((hint) => (
              <li key={hint}>{hint}</li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

import Link from "next/link";

import { ProductListingSection } from "@/components/listing/product-listing-section";
import { buildBreadcrumbs } from "@/lib/route-helpers";
import { humanizeSlug } from "@/lib/metadata";

import type { TaxonomyPageData } from "@/lib/taxonomy/types";

interface TaxonomyPageTemplateProps {
  data: TaxonomyPageData;
}

function familyLabel(family: TaxonomyPageData["family"]): string {
  if (family === "types") return "Type";
  if (family === "use-cases") return "Use Case";
  if (family === "materials") return "Material";
  return "Country";
}

export function TaxonomyPageTemplate({ data }: TaxonomyPageTemplateProps) {
  const breadcrumbs = buildBreadcrumbs([
    { label: "Catalog", href: "/catalog" },
    { label: familyLabel(data.family), href: `/${data.family}/${data.slug}` },
  ]);

  return (
    <div className="space-y-6">
      <nav aria-label="Breadcrumbs" className="flex flex-wrap items-center gap-2 text-sm text-portal-text/65">
        {breadcrumbs.map((crumb, index) => (
          <span key={`${crumb.href}-${index}`} className="flex items-center gap-2">
            <Link href={crumb.href} className="hover:text-portal-accent">
              {crumb.label}
            </Link>
            {index < breadcrumbs.length - 1 ? <span>/</span> : null}
          </span>
        ))}
      </nav>

      <section className="rounded-xl border border-portal-border bg-white p-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-portal-text/60">{familyLabel(data.family)}</p>
        <h1 className="mt-2 text-2xl font-semibold">{data.title}</h1>
        <p className="mt-2 text-sm text-portal-text/80">{data.intro}</p>
        <p className="mt-3 text-sm text-portal-text/75">{data.explanation}</p>
        {data.basisNote ? <p className="mt-3 text-sm text-portal-text/70">{data.basisNote}</p> : null}
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <article className="rounded-xl border border-portal-border bg-white p-4">
          <h2 className="text-base font-semibold">What Matters</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-portal-text/80">
            {data.whatMatters.map((entry) => (
              <li key={entry}>{entry}</li>
            ))}
          </ul>
        </article>

        <article className="rounded-xl border border-portal-border bg-white p-4">
          <h2 className="text-base font-semibold">Type Hints</h2>
          {data.recommendedTypeHints.length > 0 ? (
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-portal-text/80">
              {data.recommendedTypeHints.map((entry) => (
                <li key={entry}>{humanizeSlug(entry)}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-portal-text/75">Type hints are limited for this taxonomy page.</p>
          )}
        </article>

        <article className="rounded-xl border border-portal-border bg-white p-4">
          <h2 className="text-base font-semibold">Common Mistakes</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-portal-text/80">
            {data.commonMistakes.map((entry) => (
              <li key={entry}>{entry}</li>
            ))}
          </ul>
        </article>
      </section>

      {data.relatedLinks.length > 0 ? (
        <section className="rounded-xl border border-portal-border bg-white p-5">
          <h2 className="text-base font-semibold">Related Paths</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {data.relatedLinks.map((link) => (
              <Link key={link.href} href={link.href} className="rounded-md border border-portal-border px-3 py-2 text-sm hover:border-portal-accent">
                {link.label}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <ProductListingSection
        data={data.listing}
        emptyTitle="No Active Products Found"
        emptyDescription="This taxonomy slug is recognized, but there are currently zero active products matching it."
      />
    </div>
  );
}

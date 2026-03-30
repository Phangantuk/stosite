import Link from "next/link";

import { ProductListingSection } from "@/components/listing/product-listing-section";
import { buildBreadcrumbs } from "@/lib/route-helpers";

import type { BrandPageData } from "@/lib/brands/brand-page-loader";

interface BrandPageTemplateProps {
  data: BrandPageData;
}

export function BrandPageTemplate({ data }: BrandPageTemplateProps) {
  const breadcrumbs = buildBreadcrumbs([
    { label: "Catalog", href: "/catalog" },
    { label: data.brandName, href: `/brands/${data.slug}` },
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
        <p className="text-xs font-semibold uppercase tracking-wide text-portal-text/60">Brand</p>
        <h1 className="mt-2 text-2xl font-semibold">{data.brandName}</h1>
        <p className="mt-2 text-sm text-portal-text/80">{data.descriptionShort ?? `${data.brandName} brand overview and active hammock products.`}</p>
        {data.descriptionLong ? <p className="mt-3 text-sm text-portal-text/75">{data.descriptionLong}</p> : null}

        <dl className="mt-4 grid gap-2 text-sm md:grid-cols-2">
          {data.country ? (
            <div>
              <dt className="font-semibold">Country</dt>
              <dd className="text-portal-text/75">{data.country}</dd>
            </div>
          ) : null}
          {data.foundedYear ? (
            <div>
              <dt className="font-semibold">Founded</dt>
              <dd className="text-portal-text/75">{data.foundedYear}</dd>
            </div>
          ) : null}
          {data.priceBand ? (
            <div>
              <dt className="font-semibold">Price Positioning</dt>
              <dd className="text-portal-text/75">{data.priceBand}</dd>
            </div>
          ) : null}
          {data.shippingRegions.length > 0 ? (
            <div>
              <dt className="font-semibold">Shipping Regions</dt>
              <dd className="text-portal-text/75">{data.shippingRegions.slice(0, 4).join(", ")}</dd>
            </div>
          ) : null}
        </dl>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <article className="rounded-xl border border-portal-border bg-white p-4 md:col-span-1">
          <h2 className="text-base font-semibold">Who This Brand Is For</h2>
          <p className="mt-2 text-sm text-portal-text/80">{data.whoItsFor}</p>
        </article>

        <article className="rounded-xl border border-portal-border bg-white p-4">
          <h2 className="text-base font-semibold">Strengths</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-portal-text/80">
            {data.strengths.map((entry) => (
              <li key={entry}>{entry}</li>
            ))}
          </ul>
        </article>

        <article className="rounded-xl border border-portal-border bg-white p-4">
          <h2 className="text-base font-semibold">Weaknesses</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-portal-text/80">
            {data.weaknesses.map((entry) => (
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
        emptyTitle="No Active Products For This Brand"
        emptyDescription="This brand exists, but no active public products currently match the selected filters."
      />
    </div>
  );
}

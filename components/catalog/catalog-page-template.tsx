import { buildCatalogHref } from "@/lib/catalog/query-params";
import type { CatalogPageData } from "@/lib/catalog/types";

import { CatalogEmptyState } from "./catalog-empty-state";
import { CatalogFilterForm } from "./catalog-filter-form";
import { CatalogPagination } from "./catalog-pagination";
import { CatalogProductGrid } from "./catalog-product-grid";

interface CatalogPageTemplateProps {
  data: CatalogPageData;
}

export function CatalogPageTemplate({ data }: CatalogPageTemplateProps) {
  const clearHref = buildCatalogHref(data.basePath, data.query, {
    filters: {
      type: null,
      use_case: null,
      material: null,
      price_band: null,
      sleeper_capacity: null,
      stand_support: null,
      indoor_outdoor: null,
      bug_net: null,
      handmade: null,
    },
    page: 1,
  });

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-portal-border bg-white p-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-portal-text/60">Catalog</p>
        <h1 className="mt-2 text-2xl font-semibold">Browse Hammocks</h1>
        <p className="mt-2 text-sm text-portal-text/75">
          Server-backed filtering and sorting for active products. URLs are shareable and taxonomy-page ready.
        </p>
      </section>

      <CatalogFilterForm data={data} />

      <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-portal-border bg-white p-4">
        <p className="text-sm text-portal-text/80">
          {data.totalCount} product{data.totalCount === 1 ? "" : "s"} found
        </p>
        <p className="text-sm text-portal-text/70">
          {data.appliedFilterCount} active filter{data.appliedFilterCount === 1 ? "" : "s"}
        </p>
      </section>

      {data.products.length === 0 ? <CatalogEmptyState clearHref={clearHref} /> : <CatalogProductGrid products={data.products} />}

      <CatalogPagination data={data} />
    </div>
  );
}

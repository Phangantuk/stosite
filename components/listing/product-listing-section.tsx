import { CatalogPagination } from "@/components/catalog/catalog-pagination";
import { CatalogProductGrid } from "@/components/catalog/catalog-product-grid";
import type { CatalogPageData } from "@/lib/catalog/types";

interface ProductListingSectionProps {
  data: CatalogPageData;
  emptyTitle: string;
  emptyDescription: string;
}

export function ProductListingSection({ data, emptyTitle, emptyDescription }: ProductListingSectionProps) {
  return (
    <section className="space-y-4 rounded-xl border border-portal-border bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Matching Products</h2>
        <p className="text-sm text-portal-text/70">
          {data.totalCount} product{data.totalCount === 1 ? "" : "s"}
        </p>
      </div>

      {data.products.length === 0 ? (
        <div className="rounded-lg border border-portal-border/80 bg-portal-soft p-6 text-center">
          <h3 className="text-base font-semibold">{emptyTitle}</h3>
          <p className="mt-2 text-sm text-portal-text/75">{emptyDescription}</p>
          <a href={data.basePath} className="mt-4 inline-block text-sm font-medium text-portal-accent hover:underline">
            Clear Filters
          </a>
        </div>
      ) : (
        <>
          <CatalogProductGrid products={data.products} />
          <CatalogPagination data={data} />
        </>
      )}
    </section>
  );
}

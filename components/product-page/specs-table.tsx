import { PageSection } from "@/components/page/page-section";
import type { ProductPageData } from "@/lib/products/types";

interface ProductSpecsTableProps {
  product: ProductPageData;
}

export function ProductSpecsTable({ product }: ProductSpecsTableProps) {
  return (
    <PageSection title="Key Specs" description="Core attributes available from structured product data.">
      {product.specs.length === 0 ? (
        <p className="text-sm text-portal-text/65">Specs are still being populated.</p>
      ) : (
        <dl className="divide-y divide-portal-border rounded-lg border border-portal-border">
          {product.specs.map((spec) => (
            <div key={spec.label} className="grid gap-2 px-4 py-3 sm:grid-cols-[220px_1fr] sm:gap-4">
              <dt className="text-sm font-medium text-portal-text/75">{spec.label}</dt>
              <dd className="text-sm text-portal-text">{spec.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </PageSection>
  );
}

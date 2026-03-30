import { PageSection } from "@/components/page/page-section";
import type { ProductPageData } from "@/lib/products/types";

interface VerdictBlockProps {
  product: ProductPageData;
}

function renderList(items: string[], emptyMessage: string) {
  if (items.length === 0) {
    return <p className="text-sm text-portal-text/65">{emptyMessage}</p>;
  }

  return (
    <ul className="space-y-1 text-sm text-portal-text/85">
      {items.map((item) => (
        <li key={item}>- {item}</li>
      ))}
    </ul>
  );
}

export function VerdictBlock({ product }: VerdictBlockProps) {
  return (
    <PageSection title="Short Verdict" description="At-a-glance fit for this product.">
      <p className="text-sm text-portal-text/85">{product.shortVerdict ?? "Editorial verdict is not available yet."}</p>

      <div className="mt-5 grid gap-6 md:grid-cols-2">
        <div>
          <h3 className="mb-2 text-sm font-semibold">Best For</h3>
          {renderList(product.bestFor, "Best-for guidance has not been added yet.")}
        </div>
        <div>
          <h3 className="mb-2 text-sm font-semibold">Not For</h3>
          {renderList(product.notFor, "No explicit not-for constraints yet.")}
        </div>
      </div>
    </PageSection>
  );
}

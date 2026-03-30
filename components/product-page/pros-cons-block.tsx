import { PageSection } from "@/components/page/page-section";
import type { ProductPageData } from "@/lib/products/types";

interface ProsConsBlockProps {
  product: ProductPageData;
}

function ListOrFallback({ items, fallback }: { items: string[]; fallback: string }) {
  if (items.length === 0) {
    return <p className="text-sm text-portal-text/65">{fallback}</p>;
  }

  return (
    <ul className="space-y-1 text-sm text-portal-text/85">
      {items.map((item) => (
        <li key={item}>- {item}</li>
      ))}
    </ul>
  );
}

export function ProsConsBlock({ product }: ProsConsBlockProps) {
  return (
    <PageSection title="Pros And Cons" description="Balanced strengths and trade-offs from current structured data.">
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <h3 className="mb-2 text-sm font-semibold">Pros</h3>
          <ListOrFallback items={product.pros} fallback="Pros are not listed yet." />
        </div>
        <div>
          <h3 className="mb-2 text-sm font-semibold">Cons</h3>
          <ListOrFallback items={product.cons} fallback="Cons are not listed yet." />
        </div>
      </div>
    </PageSection>
  );
}

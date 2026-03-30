import Link from "next/link";

import { PageSection } from "@/components/page/page-section";
import type { ProductPageData } from "@/lib/products/types";

interface RelatedProductsBlockProps {
  product: ProductPageData;
}

export function RelatedProductsBlock({ product }: RelatedProductsBlockProps) {
  return (
    <PageSection title="Related Alternatives" description="Deterministic recommendations using type, use-case, brand, and price-band signals.">
      {product.relatedProducts.length === 0 ? (
        <p className="text-sm text-portal-text/65">No related alternatives available yet.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {product.relatedProducts.map((related) => (
            <article key={related.slug} className="rounded-lg border border-portal-border bg-white p-4">
              <h3 className="text-sm font-semibold">
                <Link href={`/products/${related.slug}`} className="hover:text-portal-accent">
                  {related.productName}
                </Link>
              </h3>
              <p className="mt-1 text-xs text-portal-text/65">{related.brandName}</p>
              <p className="mt-2 text-xs text-portal-text/70">
                {related.primaryType}
                {related.primaryUseCase ? ` - ${related.primaryUseCase}` : ""}
              </p>
              {related.shortVerdict ? <p className="mt-2 text-xs text-portal-text/80">{related.shortVerdict}</p> : null}
            </article>
          ))}
        </div>
      )}
    </PageSection>
  );
}

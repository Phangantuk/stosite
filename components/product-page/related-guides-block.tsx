import Link from "next/link";

import { PageSection } from "@/components/page/page-section";
import type { ProductPageData } from "@/lib/products/types";

interface RelatedGuidesBlockProps {
  product: ProductPageData;
}

export function RelatedGuidesBlock({ product }: RelatedGuidesBlockProps) {
  return (
    <PageSection title="Related Guides" description="Learning resources tied to this product category when available.">
      {product.relatedGuides.length === 0 ? (
        <p className="text-sm text-portal-text/65">Related guides are not available yet.</p>
      ) : (
        <div className="space-y-3">
          {product.relatedGuides.map((guide) => (
            <article key={guide.slug} className="rounded-lg border border-portal-border bg-white p-4">
              <h3 className="text-sm font-semibold">
                <Link href={`/guides/${guide.slug}`} className="hover:text-portal-accent">
                  {guide.title}
                </Link>
              </h3>
              {guide.summary ? <p className="mt-1 text-sm text-portal-text/75">{guide.summary}</p> : null}
            </article>
          ))}
        </div>
      )}
    </PageSection>
  );
}

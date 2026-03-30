import { PageSection } from "@/components/page/page-section";
import type { ProductPageData } from "@/lib/products/types";

interface WhyItStandsOutBlockProps {
  product: ProductPageData;
}

export function WhyItStandsOutBlock({ product }: WhyItStandsOutBlockProps) {
  return (
    <PageSection title="Why It Stands Out" description="MVP highlight summary built from product attributes and editorial fields.">
      {product.whyItStandsOut.length === 0 ? (
        <p className="text-sm text-portal-text/65">Distinctive highlights will appear once more product details are available.</p>
      ) : (
        <ul className="space-y-2 text-sm text-portal-text/85">
          {product.whyItStandsOut.map((item) => (
            <li key={item}>- {item}</li>
          ))}
        </ul>
      )}
    </PageSection>
  );
}

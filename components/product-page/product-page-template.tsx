import Link from "next/link";

import { buildBreadcrumbs } from "@/lib/route-helpers";
import type { ProductPageData } from "@/lib/products/types";

import { ProductFaqPlaceholderBlock } from "./faq-placeholder-block";
import { MerchantBlock } from "./merchant-block";
import { ProductHero } from "./product-hero";
import { ProductSpecsTable } from "./specs-table";
import { ProsConsBlock } from "./pros-cons-block";
import { RelatedGuidesBlock } from "./related-guides-block";
import { RelatedProductsBlock } from "./related-products-block";
import { VerdictBlock } from "./verdict-block";
import { WhyItStandsOutBlock } from "./why-it-stands-out-block";

interface ProductPageTemplateProps {
  data: ProductPageData;
}

export function ProductPageTemplate({ data }: ProductPageTemplateProps) {
  const breadcrumbs = buildBreadcrumbs([
    { label: "Catalog", href: "/catalog" },
    { label: data.productName, href: `/products/${data.slug}` },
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

      <ProductHero product={data} />
      <VerdictBlock product={data} />
      <ProsConsBlock product={data} />
      <ProductSpecsTable product={data} />
      <WhyItStandsOutBlock product={data} />
      <RelatedProductsBlock product={data} />
      <MerchantBlock product={data} />
      <ProductFaqPlaceholderBlock />
      <RelatedGuidesBlock product={data} />
    </div>
  );
}

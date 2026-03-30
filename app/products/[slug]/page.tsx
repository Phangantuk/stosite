import { notFound } from "next/navigation";

import { ProductPageTemplate } from "@/components/product-page/product-page-template";
import { JsonLd } from "@/components/seo/json-ld";
import { getProductPageDataBySlug, getProductPageMetadata } from "@/lib/products/product-page-loader";
import type { RoutePageProps, SlugRouteParams } from "@/lib/route-helpers";
import { buildProductBreadcrumbs } from "@/lib/seo/breadcrumbs";
import { buildBreadcrumbJsonLd, buildProductJsonLd } from "@/lib/seo/structured-data";

export async function generateMetadata({ params }: RoutePageProps<SlugRouteParams>) {
  return getProductPageMetadata(params.slug);
}

export default async function ProductSlugPage({ params }: RoutePageProps<SlugRouteParams>) {
  const data = await getProductPageDataBySlug(params.slug);

  if (!data) {
    notFound();
  }

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(
    buildProductBreadcrumbs({
      slug: data.slug,
      productName: data.productName,
    }),
  );

  const productJsonLd = buildProductJsonLd(data);

  return (
    <>
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={productJsonLd} />
      <ProductPageTemplate data={data} />
    </>
  );
}

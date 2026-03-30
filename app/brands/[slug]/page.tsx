import { notFound } from "next/navigation";

import { BrandPageTemplate } from "@/components/brands/brand-page-template";
import { JsonLd } from "@/components/seo/json-ld";
import { getBrandPageData, getBrandPageMetadata } from "@/lib/brands/brand-page-loader";
import type { RawCatalogSearchParams } from "@/lib/catalog/types";
import type { RoutePageProps, SlugRouteParams } from "@/lib/route-helpers";
import { buildBrandBreadcrumbs } from "@/lib/seo/breadcrumbs";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";

export async function generateMetadata({ params }: RoutePageProps<SlugRouteParams>) {
  return getBrandPageMetadata(params.slug);
}

interface BrandSlugPageProps extends RoutePageProps<SlugRouteParams> {
  searchParams?: RawCatalogSearchParams;
}

export default async function BrandSlugPage({ params, searchParams = {} }: BrandSlugPageProps) {
  const data = await getBrandPageData(params.slug, searchParams);

  if (!data) {
    notFound();
  }

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(
    buildBrandBreadcrumbs({
      slug: data.slug,
      brandName: data.brandName,
    }),
  );

  return (
    <>
      <JsonLd data={breadcrumbJsonLd} />
      <BrandPageTemplate data={data} />
    </>
  );
}

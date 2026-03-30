import { notFound } from "next/navigation";

import { TaxonomyPageTemplate } from "@/components/taxonomy/taxonomy-page-template";
import { JsonLd } from "@/components/seo/json-ld";
import type { RawCatalogSearchParams } from "@/lib/catalog/types";
import { getTaxonomyPageData, getTaxonomyPageMetadata } from "@/lib/taxonomy/taxonomy-loader";
import type { RoutePageProps, SlugRouteParams } from "@/lib/route-helpers";
import { buildTaxonomyBreadcrumbs } from "@/lib/seo/breadcrumbs";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";

export async function generateMetadata({ params }: RoutePageProps<SlugRouteParams>) {
  return getTaxonomyPageMetadata("materials", params.slug);
}

interface MaterialSlugPageProps extends RoutePageProps<SlugRouteParams> {
  searchParams?: RawCatalogSearchParams;
}

export default async function MaterialSlugPage({ params, searchParams = {} }: MaterialSlugPageProps) {
  const data = await getTaxonomyPageData({
    family: "materials",
    slug: params.slug,
    searchParams,
  });

  if (!data) {
    notFound();
  }

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(
    buildTaxonomyBreadcrumbs({
      family: "materials",
      slug: data.slug,
      title: data.title,
    }),
  );

  return (
    <>
      <JsonLd data={breadcrumbJsonLd} />
      <TaxonomyPageTemplate data={data} />
    </>
  );
}

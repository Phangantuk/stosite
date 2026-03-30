import { notFound } from "next/navigation";

import { TaxonomyPageTemplate } from "@/components/taxonomy/taxonomy-page-template";
import { JsonLd } from "@/components/seo/json-ld";
import type { RawCatalogSearchParams } from "@/lib/catalog/types";
import { getTaxonomyPageData, getTaxonomyPageMetadata } from "@/lib/taxonomy/taxonomy-loader";
import type { RoutePageProps, SlugRouteParams } from "@/lib/route-helpers";
import { buildTaxonomyBreadcrumbs } from "@/lib/seo/breadcrumbs";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";

export async function generateMetadata({ params }: RoutePageProps<SlugRouteParams>) {
  return getTaxonomyPageMetadata("countries", params.slug);
}

interface CountrySlugPageProps extends RoutePageProps<SlugRouteParams> {
  searchParams?: RawCatalogSearchParams;
}

export default async function CountrySlugPage({ params, searchParams = {} }: CountrySlugPageProps) {
  const data = await getTaxonomyPageData({
    family: "countries",
    slug: params.slug,
    searchParams,
  });

  if (!data) {
    notFound();
  }

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(
    buildTaxonomyBreadcrumbs({
      family: "countries",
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

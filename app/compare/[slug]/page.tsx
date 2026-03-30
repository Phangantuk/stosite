import { RoutePlaceholderPage } from "@/components/page/route-placeholder-page";
import { humanizeSlug } from "@/lib/metadata";
import { buildBreadcrumbs, type RoutePageProps, type SlugRouteParams } from "@/lib/route-helpers";
import { buildCompareMetadata } from "@/lib/seo/metadata";

export function generateMetadata({ params }: RoutePageProps<SlugRouteParams>) {
  return buildCompareMetadata({
    slug: params.slug,
    title: `Compare: ${humanizeSlug(params.slug)}`,
    description: `Comparison page placeholder for ${humanizeSlug(params.slug)}.`,
  });
}

export default function CompareSlugPage({ params }: RoutePageProps<SlugRouteParams>) {
  const breadcrumbs = buildBreadcrumbs([
    { label: "Catalog", href: "/catalog" },
    { label: `Compare ${params.slug}`, href: `/compare/${params.slug}` },
  ]);

  return (
    <RoutePlaceholderPage
      title={`Compare: ${params.slug}`}
      description="Placeholder route for comparison pages."
      params={params}
      breadcrumbs={breadcrumbs}
    />
  );
}

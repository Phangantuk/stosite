import { RoutePlaceholderPage } from "@/components/page/route-placeholder-page";
import { humanizeSlug } from "@/lib/metadata";
import { buildBreadcrumbs, type RoutePageProps, type SlugRouteParams } from "@/lib/route-helpers";
import { buildBestMetadata } from "@/lib/seo/metadata";

export function generateMetadata({ params }: RoutePageProps<SlugRouteParams>) {
  return buildBestMetadata({
    slug: params.slug,
    title: `Best: ${humanizeSlug(params.slug)}`,
    description: `Best-page placeholder for ${humanizeSlug(params.slug)}.`,
  });
}

export default function BestSlugPage({ params }: RoutePageProps<SlugRouteParams>) {
  const breadcrumbs = buildBreadcrumbs([
    { label: "Catalog", href: "/catalog" },
    { label: `Best ${params.slug}`, href: `/best/${params.slug}` },
  ]);

  return (
    <RoutePlaceholderPage
      title={`Best: ${params.slug}`}
      description="Placeholder route for editorial best-list pages."
      params={params}
      breadcrumbs={breadcrumbs}
    />
  );
}

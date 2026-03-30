import { RoutePlaceholderPage } from "@/components/page/route-placeholder-page";
import { humanizeSlug } from "@/lib/metadata";
import { buildBreadcrumbs, type RoutePageProps, type SlugRouteParams } from "@/lib/route-helpers";
import { buildGuideMetadata } from "@/lib/seo/metadata";

export function generateMetadata({ params }: RoutePageProps<SlugRouteParams>) {
  return buildGuideMetadata({
    slug: params.slug,
    title: `Guide: ${humanizeSlug(params.slug)}`,
    description: `Guide page for ${humanizeSlug(params.slug)}.`,
  });
}

export default function GuideSlugPage({ params }: RoutePageProps<SlugRouteParams>) {
  const breadcrumbs = buildBreadcrumbs([
    { label: "Home", href: "/" },
    { label: `Guide ${params.slug}`, href: `/guides/${params.slug}` },
  ]);

  return (
    <RoutePlaceholderPage
      title={`Guide: ${params.slug}`}
      description="Placeholder route for guide article pages."
      params={params}
      breadcrumbs={breadcrumbs}
    />
  );
}

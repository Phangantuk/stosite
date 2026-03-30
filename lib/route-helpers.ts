export interface BreadcrumbItem {
  label: string;
  href: string;
}

export interface SlugRouteParams {
  slug: string;
}

export interface ProductSlugParams {
  productSlug: string;
}

export interface ProductMerchantSlugParams {
  productSlug: string;
  merchantSlug: string;
}

export interface RoutePageProps<TParams> {
  params: TParams;
}

export function buildBreadcrumbs(items: BreadcrumbItem[]): BreadcrumbItem[] {
  return [{ label: "Home", href: "/" }, ...items];
}

export function buildPlaceholderPageTitle(section: string, slug: string): string {
  const pretty = slug
    .split("-")
    .filter((part) => part.length > 0)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join(" ");

  return `${section}: ${pretty}`;
}

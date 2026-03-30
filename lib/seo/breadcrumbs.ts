export interface SeoBreadcrumbItem {
  name: string;
  path: string;
}

export function buildProductBreadcrumbs(input: { slug: string; productName: string }): SeoBreadcrumbItem[] {
  return [
    { name: "Home", path: "/" },
    { name: "Catalog", path: "/catalog" },
    { name: input.productName, path: `/products/${input.slug}` },
  ];
}

export function buildBrandBreadcrumbs(input: { slug: string; brandName: string }): SeoBreadcrumbItem[] {
  return [
    { name: "Home", path: "/" },
    { name: "Catalog", path: "/catalog" },
    { name: input.brandName, path: `/brands/${input.slug}` },
  ];
}

export function buildTaxonomyBreadcrumbs(input: {
  family: "types" | "use-cases" | "materials" | "countries";
  title: string;
  slug: string;
}): SeoBreadcrumbItem[] {
  return [
    { name: "Home", path: "/" },
    { name: "Catalog", path: "/catalog" },
    { name: input.title, path: `/${input.family}/${input.slug}` },
  ];
}

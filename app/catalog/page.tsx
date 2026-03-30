import { CatalogPageTemplate } from "@/components/catalog/catalog-page-template";
import { getCatalogPageData } from "@/lib/catalog/catalog-loader";
import type { RawCatalogSearchParams } from "@/lib/catalog/types";
import { buildCatalogMetadata } from "@/lib/seo/metadata";

export const metadata = buildCatalogMetadata();

interface CatalogPageProps {
  searchParams?: RawCatalogSearchParams;
}

export default async function CatalogPage({ searchParams = {} }: CatalogPageProps) {
  const data = await getCatalogPageData(searchParams, { basePath: "/catalog" });

  return <CatalogPageTemplate data={data} />;
}

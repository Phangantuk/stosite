import type { CatalogPageData, RawCatalogSearchParams } from "@/lib/catalog/types";

export type TaxonomyFamily = "types" | "use-cases" | "materials" | "countries";

export interface TaxonomyRelatedLink {
  label: string;
  href: string;
}

export interface TaxonomyPageData {
  family: TaxonomyFamily;
  slug: string;
  title: string;
  intro: string;
  explanation: string;
  basisNote: string | null;
  whatMatters: string[];
  recommendedTypeHints: string[];
  commonMistakes: string[];
  relatedLinks: TaxonomyRelatedLink[];
  listing: CatalogPageData;
}

export interface TaxonomyLoaderInput {
  family: TaxonomyFamily;
  slug: string;
  searchParams: RawCatalogSearchParams;
}

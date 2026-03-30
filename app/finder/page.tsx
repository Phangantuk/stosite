import { FinderPageTemplate } from "@/components/finder/finder-page-template";
import { getFinderPageData } from "@/lib/finder/finder-page-loader";
import type { RawFinderSearchParams } from "@/lib/finder/query-params";
import { buildFinderMetadata } from "@/lib/seo/metadata";

export const metadata = buildFinderMetadata();

interface FinderPageProps {
  searchParams?: RawFinderSearchParams;
}

export default async function FinderPage({ searchParams = {} }: FinderPageProps) {
  const data = await getFinderPageData(searchParams);
  return <FinderPageTemplate data={data} />;
}

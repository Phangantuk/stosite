import type { MetadataRoute } from "next";

import { loadSitemapEntries } from "@/lib/seo/sitemap-loader";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return loadSitemapEntries();
}

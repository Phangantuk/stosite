import type { SourcePageType } from "@prisma/client";

import { toOutboundSourceQuery } from "./source-attribution";

interface OutboundLinkOptions {
  sourcePageType?: SourcePageType;
  sourcePageSlug?: string | null;
}

function buildUrl(path: string, options: OutboundLinkOptions = {}): string {
  const params = toOutboundSourceQuery({
    sourcePageType: options.sourcePageType,
    sourcePageSlug: options.sourcePageSlug ?? null,
  });

  const query = params.toString();
  return query.length > 0 ? `${path}?${query}` : path;
}

export function buildTrackedProductOutboundPath(productSlug: string, options: OutboundLinkOptions = {}): string {
  return buildUrl(`/go/${encodeURIComponent(productSlug)}`, options);
}

export function buildTrackedMerchantOutboundPath(
  productSlug: string,
  merchantSlug: string,
  options: OutboundLinkOptions = {},
): string {
  return buildUrl(`/go/${encodeURIComponent(productSlug)}/${encodeURIComponent(merchantSlug)}`, options);
}

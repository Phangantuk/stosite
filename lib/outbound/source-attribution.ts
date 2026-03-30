import { SourcePageType } from "@prisma/client";

export interface OutboundSourceAttribution {
  sourcePageType: SourcePageType;
  sourcePageSlug: string | null;
}

const SOURCE_PAGE_TYPE_VALUES = new Set<SourcePageType>(Object.values(SourcePageType));
const MAX_SOURCE_SLUG_LENGTH = 160;

function normalizeSourcePageType(rawValue: string | null | undefined): SourcePageType | null {
  if (!rawValue) {
    return null;
  }

  const normalized = rawValue.trim().toUpperCase().replace(/[-\s]+/g, "_");
  if (SOURCE_PAGE_TYPE_VALUES.has(normalized as SourcePageType)) {
    return normalized as SourcePageType;
  }

  // Friendly aliases
  if (normalized === "BEST") return SourcePageType.BEST_PAGE;
  if (normalized === "CATALOG") return SourcePageType.TAXONOMY;

  return null;
}

function normalizeSourcePageSlug(rawValue: string | null | undefined): string | null {
  if (!rawValue) {
    return null;
  }

  const sanitized = rawValue.trim().slice(0, MAX_SOURCE_SLUG_LENGTH);
  if (sanitized.length === 0) {
    return null;
  }

  return sanitized.replace(/[^\w\-/:]/g, "");
}

export function parseOutboundSourceAttribution(searchParams: URLSearchParams): OutboundSourceAttribution {
  const sourceTypeRaw = searchParams.get("source_page_type");
  const sourceSlugRaw = searchParams.get("source_page_slug");

  return {
    sourcePageType: normalizeSourcePageType(sourceTypeRaw) ?? SourcePageType.OTHER,
    sourcePageSlug: normalizeSourcePageSlug(sourceSlugRaw),
  };
}

export function toOutboundSourceQuery(input: Partial<OutboundSourceAttribution> = {}): URLSearchParams {
  const params = new URLSearchParams();

  if (input.sourcePageType && SOURCE_PAGE_TYPE_VALUES.has(input.sourcePageType)) {
    params.set("source_page_type", input.sourcePageType);
  }

  const normalizedSlug = normalizeSourcePageSlug(input.sourcePageSlug);
  if (normalizedSlug) {
    params.set("source_page_slug", normalizedSlug);
  }

  return params;
}

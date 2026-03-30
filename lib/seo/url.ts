export type CanonicalPageType =
  | "home"
  | "finder"
  | "catalog"
  | "product"
  | "brand"
  | "taxonomy"
  | "guide"
  | "best"
  | "compare"
  | "generic";

const DEFAULT_SITE_URL = "https://example.com";

export function getSiteUrl(): URL {
  try {
    return new URL(process.env.NEXT_PUBLIC_SITE_URL ?? DEFAULT_SITE_URL);
  } catch {
    return new URL(DEFAULT_SITE_URL);
  }
}

export function normalizePath(path: string): string {
  if (!path || path.trim().length === 0) {
    return "/";
  }

  try {
    if (path.startsWith("http://") || path.startsWith("https://")) {
      return new URL(path).pathname || "/";
    }
  } catch {
    // ignore invalid absolute URL, fallback to raw parsing below
  }

  const [withoutQuery] = path.split("?");
  const [withoutHash] = withoutQuery.split("#");
  const normalized = withoutHash.startsWith("/") ? withoutHash : `/${withoutHash}`;
  return normalized.replace(/\/{2,}/g, "/");
}

export function buildCanonicalPath(input: { pageType: CanonicalPageType; path: string }): string {
  const normalized = normalizePath(input.path);

  // MVP canonical policy:
  // - Finder and Catalog are query-driven surfaces.
  // - Canonical stays at the base route to avoid index bloat from parameter permutations.
  if (input.pageType === "finder") {
    return "/finder";
  }

  if (input.pageType === "catalog") {
    return "/catalog";
  }

  return normalized;
}

export function buildAbsoluteUrl(path: string): string {
  const site = getSiteUrl();
  const normalized = normalizePath(path);
  return new URL(normalized, site).toString();
}

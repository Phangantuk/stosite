export function slugifyTaxonomyValue(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[_\s]+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function buildSlugCandidates(slug: string): string[] {
  const trimmed = slug.trim();
  if (trimmed.length === 0) {
    return [];
  }

  const decoded = decodeURIComponent(trimmed);
  const normalizedSlug = decoded.toLowerCase();
  const spaceVariant = normalizedSlug.replace(/-/g, " ");
  const underscoreVariant = normalizedSlug.replace(/-/g, "_");
  const compactVariant = normalizedSlug.replace(/-/g, "");

  return Array.from(new Set([normalizedSlug, spaceVariant, underscoreVariant, compactVariant])).filter((entry) => entry.length > 0);
}

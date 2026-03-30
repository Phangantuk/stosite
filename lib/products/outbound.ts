export function toSafeOutboundUrl(value: string | null | undefined): string | null {
  if (!value) {
    return null;
  }

  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return null;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }

    return parsed.toString();
  } catch {
    return null;
  }
}

export function resolveOutboundUrl(options: {
  merchantProductUrl?: string | null;
  merchantAffiliateUrl?: string | null;
  productAffiliateUrl?: string | null;
}): string | null {
  return (
    toSafeOutboundUrl(options.merchantAffiliateUrl) ??
    toSafeOutboundUrl(options.merchantProductUrl) ??
    toSafeOutboundUrl(options.productAffiliateUrl) ??
    null
  );
}

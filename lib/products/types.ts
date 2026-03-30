export interface ProductBrandSummary {
  name: string;
  slug: string;
  country: string | null;
  siteUrl: string | null;
}

export interface ProductSpecRow {
  label: string;
  value: string;
}

export interface ProductMerchantOption {
  merchantName: string;
  merchantSlug: string | null;
  merchantType: string | null;
  availabilityStatus: string;
  priceLabel: string | null;
  isPrimary: boolean;
  outboundUrl: string;
  trackedOutboundPath: string;
}

export interface RelatedProductCard {
  slug: string;
  productName: string;
  brandName: string;
  primaryType: string;
  primaryUseCase: string | null;
  shortVerdict: string | null;
  imageUrl: string | null;
  priceBand: string | null;
}

export interface RelatedGuideCard {
  slug: string;
  title: string;
  summary: string | null;
}

export interface ProductPageData {
  slug: string;
  productName: string;
  shortName: string | null;
  brand: ProductBrandSummary;
  imageUrl: string | null;
  imageUrls: string[];
  shortVerdict: string | null;
  bestFor: string[];
  notFor: string[];
  pros: string[];
  cons: string[];
  whyItStandsOut: string[];
  specs: ProductSpecRow[];
  merchantOptions: ProductMerchantOption[];
  primaryMerchant: ProductMerchantOption | null;
  secondaryMerchants: ProductMerchantOption[];
  relatedProducts: RelatedProductCard[];
  relatedGuides: RelatedGuideCard[];
}

export interface PublicProductMetadata {
  title: string;
  description: string;
}

import { Prisma, PrismaClient } from "@prisma/client";

import {
  NormalizedBrandInput,
  NormalizedMerchantInput,
  NormalizedProductInput,
  NormalizedProductMerchantInput,
  UpsertResult,
} from "./types";

type PrismaExecutor = PrismaClient | Prisma.TransactionClient;

function toJsonArray(values: string[] | null): Prisma.InputJsonValue | undefined {
  return values ? (values as Prisma.InputJsonValue) : undefined;
}

export class CatalogImportRepository {
  constructor(private readonly prisma: PrismaExecutor) {}

  async upsertBrand(input: NormalizedBrandInput): Promise<{ id: string } & UpsertResult> {
    const existing = await this.prisma.brand.findUnique({
      where: { slug: input.slug },
      select: { id: true },
    });

    const payload: Prisma.BrandUncheckedCreateInput = {
      slug: input.slug,
      brand_name: input.brand_name,
      country: input.country,
      founded_year: input.founded_year,
      description_short: input.description_short,
      description_long: input.description_long,
      positioning_class: input.positioning_class,
      handmade_vs_factory: input.handmade_vs_factory,
      primary_use_cases: toJsonArray(input.primary_use_cases),
      primary_materials: toJsonArray(input.primary_materials),
      price_band: input.price_band,
      shipping_regions: toJsonArray(input.shipping_regions),
      site_url: input.site_url,
      logo_url: input.logo_url,
      affiliate_available: input.affiliate_available,
      status: input.status,
    };

    const record = await this.prisma.brand.upsert({
      where: { slug: input.slug },
      create: payload,
      update: payload,
      select: { id: true },
    });

    return { id: record.id, created: !existing };
  }

  async upsertProduct(input: NormalizedProductInput, brandId: string): Promise<{ id: string } & UpsertResult> {
    const existing = await this.prisma.product.findUnique({
      where: { slug: input.slug },
      select: { id: true },
    });

    const payload: Prisma.ProductUncheckedCreateInput = {
      slug: input.slug,
      status: input.status,
      product_name: input.product_name,
      short_name: input.short_name,
      brand_id: brandId,
      primary_type: input.primary_type,
      secondary_types: toJsonArray(input.secondary_types),
      primary_use_case: input.primary_use_case,
      secondary_use_cases: toJsonArray(input.secondary_use_cases),
      material_primary: input.material_primary,
      material_secondary: input.material_secondary,
      sleeper_capacity: input.sleeper_capacity,
      max_weight_capacity_kg: input.max_weight_capacity_kg,
      product_weight_kg: input.product_weight_kg,
      packed_size_class: input.packed_size_class,
      length_cm: input.length_cm,
      width_cm: input.width_cm,
      indoor_outdoor: input.indoor_outdoor,
      stand_required: input.stand_required,
      stand_included: input.stand_included,
      stand_compatible: input.stand_compatible,
      requires_trees: input.requires_trees,
      tree_straps_included: input.tree_straps_included,
      carabiners_included: input.carabiners_included,
      bug_net: input.bug_net,
      integrated_bug_net: input.integrated_bug_net,
      tarp_compatible: input.tarp_compatible,
      rain_ready: input.rain_ready,
      fast_dry: input.fast_dry,
      weather_resistant: input.weather_resistant,
      uv_resistant: input.uv_resistant,
      machine_washable: input.machine_washable,
      handmade: input.handmade,
      artisan_made: input.artisan_made,
      origin_country: input.origin_country,
      made_in_country: input.made_in_country,
      shipping_regions: toJsonArray(input.shipping_regions),
      price_min: input.price_min,
      price_max: input.price_max,
      currency: input.currency,
      price_band: input.price_band,
      comfort_class: input.comfort_class,
      portability_class: input.portability_class,
      features: toJsonArray(input.features),
      image_url_primary: input.image_url_primary,
      image_urls: toJsonArray(input.image_urls),
      affiliate_url_primary: input.affiliate_url_primary,
      affiliate_url_secondary: input.affiliate_url_secondary,
      short_verdict: input.short_verdict,
      best_for: toJsonArray(input.best_for),
      not_for: toJsonArray(input.not_for),
      pros: toJsonArray(input.pros),
      cons: toJsonArray(input.cons),
      score_comfort: input.score_comfort,
      score_portability: input.score_portability,
      score_value: input.score_value,
      score_durability: input.score_durability,
      score_weather_readiness: input.score_weather_readiness,
      score_beginner_friendliness: input.score_beginner_friendliness,
      score_overall: input.score_overall,
      data_quality_score: input.data_quality_score,
      last_verified_at: input.last_verified_at,
    };

    const record = await this.prisma.product.upsert({
      where: { slug: input.slug },
      create: payload,
      update: payload,
      select: { id: true },
    });

    return { id: record.id, created: !existing };
  }

  async upsertMerchant(input: NormalizedMerchantInput): Promise<{ id: string } & UpsertResult> {
    const existing = await this.prisma.merchant.findUnique({
      where: { slug: input.slug },
      select: { id: true },
    });

    const payload: Prisma.MerchantUncheckedCreateInput = {
      slug: input.slug,
      merchant_name: input.merchant_name,
      merchant_type: input.merchant_type,
      regions: toJsonArray(input.regions),
      affiliate_network: input.affiliate_network,
      base_url: input.base_url,
      status: input.status,
    };

    const record = await this.prisma.merchant.upsert({
      where: { slug: input.slug },
      create: payload,
      update: payload,
      select: { id: true },
    });

    return { id: record.id, created: !existing };
  }

  async upsertProductMerchant(
    productId: string,
    merchantId: string,
    input: NormalizedProductMerchantInput,
  ): Promise<UpsertResult> {
    const existing = await this.prisma.productMerchant.findUnique({
      where: {
        product_id_merchant_id: {
          product_id: productId,
          merchant_id: merchantId,
        },
      },
      select: { id: true },
    });

    const payload: Prisma.ProductMerchantUncheckedCreateInput = {
      product_id: productId,
      merchant_id: merchantId,
      merchant_product_url: input.merchant_product_url,
      affiliate_url: input.affiliate_url,
      availability_status: input.availability_status,
      price: input.price,
      currency: input.currency,
      shipping_regions: toJsonArray(input.shipping_regions),
      last_checked_at: input.last_checked_at,
      is_primary: input.is_primary,
    };

    await this.prisma.productMerchant.upsert({
      where: {
        product_id_merchant_id: {
          product_id: productId,
          merchant_id: merchantId,
        },
      },
      create: payload,
      update: payload,
    });

    return { created: !existing };
  }
}

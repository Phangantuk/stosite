-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "EntityStatus" AS ENUM ('DRAFT', 'ACTIVE', 'INACTIVE', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "IndoorOutdoor" AS ENUM ('INDOOR', 'OUTDOOR', 'BOTH');

-- CreateEnum
CREATE TYPE "HandmadeFactoryType" AS ENUM ('HANDMADE', 'FACTORY', 'HYBRID');

-- CreateEnum
CREATE TYPE "MerchantType" AS ENUM ('BRAND_STORE', 'MARKETPLACE', 'RETAILER', 'SPECIALTY_OUTDOOR', 'OTHER');

-- CreateEnum
CREATE TYPE "AvailabilityStatus" AS ENUM ('IN_STOCK', 'OUT_OF_STOCK', 'PREORDER', 'DISCONTINUED', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "SourcePageType" AS ENUM ('PRODUCT', 'BRAND', 'GUIDE', 'BEST_PAGE', 'COMPARISON', 'TAXONOMY', 'FINDER', 'OTHER');

-- CreateEnum
CREATE TYPE "FinderEventType" AS ENUM ('SESSION_STARTED', 'QUESTION_ANSWERED', 'QUESTION_SKIPPED', 'RESULTS_VIEWED', 'RESULT_CLICKED', 'SESSION_ENDED');

-- CreateEnum
CREATE TYPE "ComparisonType" AS ENUM ('PRODUCT_VS_PRODUCT', 'BRAND_VS_BRAND', 'CATEGORY_VS_CATEGORY', 'FEATURE_COMPARISON', 'OTHER');

-- CreateEnum
CREATE TYPE "ComparisonEntityType" AS ENUM ('PRODUCT', 'BRAND', 'TAXONOMY', 'GUIDE', 'BEST_PAGE', 'CUSTOM');

-- CreateTable
CREATE TABLE "products" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "status" "EntityStatus" NOT NULL DEFAULT 'DRAFT',
    "product_name" TEXT NOT NULL,
    "short_name" TEXT,
    "brand_id" UUID NOT NULL,
    "primary_type" TEXT NOT NULL,
    "secondary_types" JSONB,
    "primary_use_case" TEXT,
    "secondary_use_cases" JSONB,
    "material_primary" TEXT,
    "material_secondary" TEXT,
    "sleeper_capacity" INTEGER,
    "max_weight_capacity_kg" DECIMAL(10,2),
    "product_weight_kg" DECIMAL(10,2),
    "packed_size_class" TEXT,
    "length_cm" DECIMAL(10,2),
    "width_cm" DECIMAL(10,2),
    "indoor_outdoor" "IndoorOutdoor",
    "stand_required" BOOLEAN,
    "stand_included" BOOLEAN,
    "stand_compatible" BOOLEAN,
    "requires_trees" BOOLEAN,
    "tree_straps_included" BOOLEAN,
    "carabiners_included" BOOLEAN,
    "bug_net" BOOLEAN,
    "integrated_bug_net" BOOLEAN,
    "tarp_compatible" BOOLEAN,
    "rain_ready" BOOLEAN,
    "fast_dry" BOOLEAN,
    "weather_resistant" BOOLEAN,
    "uv_resistant" BOOLEAN,
    "machine_washable" BOOLEAN,
    "handmade" BOOLEAN,
    "artisan_made" BOOLEAN,
    "origin_country" TEXT,
    "made_in_country" TEXT,
    "shipping_regions" JSONB,
    "price_min" DECIMAL(10,2),
    "price_max" DECIMAL(10,2),
    "currency" VARCHAR(3),
    "price_band" TEXT,
    "comfort_class" TEXT,
    "portability_class" TEXT,
    "features" JSONB,
    "image_url_primary" TEXT,
    "image_urls" JSONB,
    "affiliate_url_primary" TEXT,
    "affiliate_url_secondary" TEXT,
    "short_verdict" TEXT,
    "best_for" JSONB,
    "not_for" JSONB,
    "pros" JSONB,
    "cons" JSONB,
    "score_comfort" DECIMAL(5,2),
    "score_portability" DECIMAL(5,2),
    "score_value" DECIMAL(5,2),
    "score_durability" DECIMAL(5,2),
    "score_weather_readiness" DECIMAL(5,2),
    "score_beginner_friendliness" DECIMAL(5,2),
    "score_overall" DECIMAL(5,2),
    "data_quality_score" DECIMAL(5,2),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "last_verified_at" TIMESTAMP(3),

    CONSTRAINT "products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "brands" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "brand_name" TEXT NOT NULL,
    "country" TEXT,
    "founded_year" INTEGER,
    "description_short" TEXT,
    "description_long" TEXT,
    "positioning_class" TEXT,
    "handmade_vs_factory" "HandmadeFactoryType",
    "primary_use_cases" JSONB,
    "primary_materials" JSONB,
    "price_band" TEXT,
    "shipping_regions" JSONB,
    "site_url" TEXT,
    "logo_url" TEXT,
    "affiliate_available" BOOLEAN NOT NULL DEFAULT false,
    "status" "EntityStatus" NOT NULL DEFAULT 'DRAFT',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "brands_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "merchants" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "merchant_name" TEXT NOT NULL,
    "merchant_type" "MerchantType" NOT NULL,
    "regions" JSONB,
    "affiliate_network" TEXT,
    "base_url" TEXT,
    "status" "EntityStatus" NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "merchants_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_merchants" (
    "id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "merchant_id" UUID NOT NULL,
    "merchant_product_url" TEXT NOT NULL,
    "affiliate_url" TEXT,
    "availability_status" "AvailabilityStatus" NOT NULL DEFAULT 'UNKNOWN',
    "price" DECIMAL(10,2),
    "currency" VARCHAR(3),
    "shipping_regions" JSONB,
    "last_checked_at" TIMESTAMP(3),
    "is_primary" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "product_merchants_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "guides" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "topic_cluster" TEXT,
    "summary" TEXT,
    "body_source" TEXT,
    "status" "EntityStatus" NOT NULL DEFAULT 'DRAFT',
    "priority" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "guides_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "best_pages" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "use_case" TEXT,
    "filters_json" JSONB,
    "ranking_logic_key" TEXT,
    "status" "EntityStatus" NOT NULL DEFAULT 'DRAFT',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "best_pages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "comparisons" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "compare_type" "ComparisonType" NOT NULL,
    "left_entity_type" "ComparisonEntityType" NOT NULL,
    "left_entity_id_or_slug" TEXT NOT NULL,
    "right_entity_type" "ComparisonEntityType" NOT NULL,
    "right_entity_id_or_slug" TEXT NOT NULL,
    "status" "EntityStatus" NOT NULL DEFAULT 'DRAFT',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "comparisons_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "click_events" (
    "id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "merchant_id" UUID NOT NULL,
    "source_page_type" "SourcePageType" NOT NULL,
    "source_page_slug" TEXT,
    "click_target_url" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "click_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "finder_events" (
    "id" UUID NOT NULL,
    "session_key" TEXT NOT NULL,
    "event_type" "FinderEventType" NOT NULL,
    "answers_json" JSONB,
    "results_json" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "finder_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "products_slug_key" ON "products"("slug");

-- CreateIndex
CREATE INDEX "products_brand_id_idx" ON "products"("brand_id");

-- CreateIndex
CREATE INDEX "products_status_idx" ON "products"("status");

-- CreateIndex
CREATE INDEX "products_primary_type_idx" ON "products"("primary_type");

-- CreateIndex
CREATE INDEX "products_primary_use_case_idx" ON "products"("primary_use_case");

-- CreateIndex
CREATE INDEX "products_price_min_price_max_idx" ON "products"("price_min", "price_max");

-- CreateIndex
CREATE UNIQUE INDEX "brands_slug_key" ON "brands"("slug");

-- CreateIndex
CREATE INDEX "brands_status_idx" ON "brands"("status");

-- CreateIndex
CREATE INDEX "brands_country_idx" ON "brands"("country");

-- CreateIndex
CREATE UNIQUE INDEX "merchants_slug_key" ON "merchants"("slug");

-- CreateIndex
CREATE INDEX "merchants_merchant_type_idx" ON "merchants"("merchant_type");

-- CreateIndex
CREATE INDEX "merchants_status_idx" ON "merchants"("status");

-- CreateIndex
CREATE INDEX "product_merchants_merchant_id_idx" ON "product_merchants"("merchant_id");

-- CreateIndex
CREATE INDEX "product_merchants_availability_status_idx" ON "product_merchants"("availability_status");

-- CreateIndex
CREATE INDEX "product_merchants_product_id_is_primary_idx" ON "product_merchants"("product_id", "is_primary");

-- CreateIndex
CREATE UNIQUE INDEX "product_merchants_product_id_merchant_id_key" ON "product_merchants"("product_id", "merchant_id");

-- CreateIndex
CREATE UNIQUE INDEX "guides_slug_key" ON "guides"("slug");

-- CreateIndex
CREATE INDEX "guides_status_idx" ON "guides"("status");

-- CreateIndex
CREATE INDEX "guides_topic_cluster_idx" ON "guides"("topic_cluster");

-- CreateIndex
CREATE INDEX "guides_priority_idx" ON "guides"("priority");

-- CreateIndex
CREATE UNIQUE INDEX "best_pages_slug_key" ON "best_pages"("slug");

-- CreateIndex
CREATE INDEX "best_pages_status_idx" ON "best_pages"("status");

-- CreateIndex
CREATE INDEX "best_pages_use_case_idx" ON "best_pages"("use_case");

-- CreateIndex
CREATE UNIQUE INDEX "comparisons_slug_key" ON "comparisons"("slug");

-- CreateIndex
CREATE INDEX "comparisons_compare_type_status_idx" ON "comparisons"("compare_type", "status");

-- CreateIndex
CREATE INDEX "comparisons_left_entity_type_left_entity_id_or_slug_idx" ON "comparisons"("left_entity_type", "left_entity_id_or_slug");

-- CreateIndex
CREATE INDEX "comparisons_right_entity_type_right_entity_id_or_slug_idx" ON "comparisons"("right_entity_type", "right_entity_id_or_slug");

-- CreateIndex
CREATE INDEX "click_events_product_id_created_at_idx" ON "click_events"("product_id", "created_at");

-- CreateIndex
CREATE INDEX "click_events_merchant_id_created_at_idx" ON "click_events"("merchant_id", "created_at");

-- CreateIndex
CREATE INDEX "click_events_source_page_type_source_page_slug_idx" ON "click_events"("source_page_type", "source_page_slug");

-- CreateIndex
CREATE INDEX "click_events_created_at_idx" ON "click_events"("created_at");

-- CreateIndex
CREATE INDEX "finder_events_session_key_created_at_idx" ON "finder_events"("session_key", "created_at");

-- CreateIndex
CREATE INDEX "finder_events_event_type_created_at_idx" ON "finder_events"("event_type", "created_at");

-- CreateIndex
CREATE INDEX "finder_events_created_at_idx" ON "finder_events"("created_at");

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "products_brand_id_fkey" FOREIGN KEY ("brand_id") REFERENCES "brands"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_merchants" ADD CONSTRAINT "product_merchants_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_merchants" ADD CONSTRAINT "product_merchants_merchant_id_fkey" FOREIGN KEY ("merchant_id") REFERENCES "merchants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "click_events" ADD CONSTRAINT "click_events_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "click_events" ADD CONSTRAINT "click_events_merchant_id_fkey" FOREIGN KEY ("merchant_id") REFERENCES "merchants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


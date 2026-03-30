# Product Import CSV Format

The importer expects UTF-8 CSV with a header row.

## Required base columns

- slug
- product_name
- brand (or brand_name)
- primary_type

## Product status and identity

- status
- short_name

## Classification and materials

- secondary_types
- primary_use_case
- secondary_use_cases
- material_primary
- material_secondary

## Capacity and dimensions

- sleeper_capacity
- max_weight_capacity_kg
- product_weight_kg
- length_cm
- width_cm
- packed_size_class
- indoor_outdoor

## Installation and feature flags

- stand_required
- stand_included
- stand_compatible
- requires_trees
- tree_straps_included
- carabiners_included
- bug_net
- integrated_bug_net
- tarp_compatible
- rain_ready
- fast_dry
- weather_resistant
- uv_resistant
- machine_washable
- handmade
- artisan_made

## Pricing and commerce

- price_min
- price_max
- currency
- price_band
- shipping_regions
- affiliate_url_primary
- affiliate_url_secondary

## Editorial content

- image_url_primary
- image_urls
- short_verdict
- best_for
- not_for
- pros
- cons
- features

## Optional editorial scores

- score_comfort
- score_portability
- score_value
- score_durability
- score_weather_readiness
- score_beginner_friendliness
- score_overall

## Brand columns (optional, upserted by slug)

- brand_slug
- brand_country
- brand_founded_year
- brand_description_short
- brand_description_long
- brand_positioning_class
- brand_handmade_vs_factory
- brand_primary_use_cases
- brand_primary_materials
- brand_price_band
- brand_shipping_regions
- brand_site_url
- brand_logo_url
- brand_affiliate_available
- brand_status

## Merchant columns (optional)

- merchant_name
- merchant_slug
- merchant_type
- merchant_regions
- merchant_affiliate_network
- merchant_base_url
- merchant_status

## Product-merchant link columns (optional)

- merchant_product_url
- product_merchant_affiliate_url
- availability_status
- merchant_price
- merchant_currency
- merchant_shipping_regions
- last_checked_at
- is_primary

## List values

For list-like fields, separate values with `|` (recommended), `;`, or `,`.

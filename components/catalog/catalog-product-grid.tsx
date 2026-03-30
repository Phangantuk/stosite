import type { CatalogProductCard as CatalogProductCardData } from "@/lib/catalog/types";

import { CatalogProductCard } from "./catalog-product-card";

interface CatalogProductGridProps {
  products: CatalogProductCardData[];
}

export function CatalogProductGrid({ products }: CatalogProductGridProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => (
        <CatalogProductCard key={product.slug} product={product} />
      ))}
    </div>
  );
}

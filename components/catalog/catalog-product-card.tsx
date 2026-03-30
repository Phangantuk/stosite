import Image from "next/image";
import Link from "next/link";

import type { CatalogProductCard as CatalogProductCardData } from "@/lib/catalog/types";

interface CatalogProductCardProps {
  product: CatalogProductCardData;
}

export function CatalogProductCard({ product }: CatalogProductCardProps) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-portal-border bg-white">
      <div className="aspect-[4/3] w-full bg-portal-soft">
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.productName}
            width={720}
            height={540}
            className="h-full w-full object-cover"
            unoptimized
          />
        ) : (
          <div className="flex h-full items-center justify-center px-4 text-sm text-portal-text/60">Image coming soon</div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-base font-semibold">
          <Link href={`/products/${product.slug}`} className="hover:text-portal-accent">
            {product.productName}
          </Link>
        </h3>

        <p className="mt-1 text-xs text-portal-text/65">{product.brandName}</p>

        <p className="mt-2 text-xs text-portal-text/70">
          {product.primaryType}
          {product.primaryUseCase ? ` | ${product.primaryUseCase}` : ""}
        </p>

        {product.shortVerdict ? <p className="mt-2 text-sm text-portal-text/85">{product.shortVerdict}</p> : null}

        {product.quickFeatures.length > 0 ? (
          <ul className="mt-3 space-y-1 text-xs text-portal-text/75">
            {product.quickFeatures.map((feature) => (
              <li key={feature}>- {feature}</li>
            ))}
          </ul>
        ) : null}

        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm font-medium text-portal-text">{product.priceLabel ?? "Price details pending"}</p>
          <Link href={`/products/${product.slug}`} className="text-sm font-medium text-portal-accent hover:underline">
            View Product
          </Link>
        </div>
      </div>
    </article>
  );
}

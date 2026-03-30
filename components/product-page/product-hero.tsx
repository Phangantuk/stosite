import Image from "next/image";
import Link from "next/link";

import type { ProductPageData } from "@/lib/products/types";

interface ProductHeroProps {
  product: ProductPageData;
}

export function ProductHero({ product }: ProductHeroProps) {
  return (
    <section className="grid gap-6 rounded-xl border border-portal-border bg-white p-6 lg:grid-cols-[1.1fr_1fr]">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-portal-text/60">Product Profile</p>
        <h1 className="mt-2 text-3xl font-semibold">{product.productName}</h1>
        <p className="mt-2 text-sm text-portal-text/75">
          By{" "}
          <Link href={`/brands/${product.brand.slug}`} className="font-medium text-portal-accent hover:underline">
            {product.brand.name}
          </Link>
        </p>
        {product.brand.country ? <p className="mt-1 text-sm text-portal-text/65">Brand country: {product.brand.country}</p> : null}
        {product.brand.siteUrl ? (
          <p className="mt-1 text-sm text-portal-text/65">
            <Link href={product.brand.siteUrl} target="_blank" rel="noopener noreferrer" className="hover:text-portal-accent">
              Brand website
            </Link>
          </p>
        ) : null}
        {product.shortName ? <p className="mt-2 text-sm text-portal-text/70">Also known as: {product.shortName}</p> : null}
      </div>

      <div className="overflow-hidden rounded-lg border border-portal-border bg-portal-soft">
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.productName}
            width={960}
            height={640}
            className="h-full w-full object-cover"
            unoptimized
          />
        ) : (
          <div className="flex h-full min-h-56 items-center justify-center p-6 text-sm text-portal-text/60">
            Product image coming soon
          </div>
        )}
      </div>
    </section>
  );
}

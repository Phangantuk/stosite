import Link from "next/link";

import { PageSection } from "@/components/page/page-section";
import type { ProductPageData } from "@/lib/products/types";

interface MerchantBlockProps {
  product: ProductPageData;
}

function MerchantCard({
  merchant,
  emphasized,
}: {
  merchant: ProductPageData["merchantOptions"][number];
  emphasized?: boolean;
}) {
  return (
    <article
      className={`rounded-lg border p-4 ${
        emphasized ? "border-portal-accent bg-portal-soft" : "border-portal-border bg-white"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold">{merchant.merchantName}</h3>
          <p className="mt-1 text-xs text-portal-text/65">{merchant.availabilityStatus}</p>
          {merchant.priceLabel ? <p className="mt-1 text-xs text-portal-text/65">{merchant.priceLabel}</p> : null}
        </div>
        <Link
          href={merchant.trackedOutboundPath}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-md bg-portal-accent px-3 py-2 text-xs font-medium text-white hover:bg-portal-text"
        >
          Visit Merchant
        </Link>
      </div>
    </article>
  );
}

export function MerchantBlock({ product }: MerchantBlockProps) {
  return (
    <PageSection title="Where To Buy" description="Outbound buying options from current merchant records.">
      {product.merchantOptions.length === 0 ? (
        <p className="text-sm text-portal-text/65">No merchant links are currently available for this product.</p>
      ) : (
        <div className="space-y-4">
          {product.primaryMerchant ? (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-portal-text/60">Primary Option</p>
              <MerchantCard merchant={product.primaryMerchant} emphasized />
            </div>
          ) : null}

          {product.secondaryMerchants.length > 0 ? (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-portal-text/60">Other Options</p>
              <div className="grid gap-3 md:grid-cols-2">
                {product.secondaryMerchants.map((merchant) => (
                  <MerchantCard
                    key={`${merchant.merchantSlug ?? merchant.merchantName}-${merchant.trackedOutboundPath}`}
                    merchant={merchant}
                  />
                ))}
              </div>
            </div>
          ) : null}
        </div>
      )}
    </PageSection>
  );
}

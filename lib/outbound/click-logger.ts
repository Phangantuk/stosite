import { SourcePageType, type Prisma } from "@prisma/client";

import { getPrismaClient } from "../server/prisma";
import type { OutboundSourceAttribution } from "./source-attribution";

interface BuildClickEventDataInput {
  productId: string;
  merchantId: string | null;
  clickTargetUrl: string;
  source: OutboundSourceAttribution;
}

export function buildClickEventData(input: BuildClickEventDataInput): Prisma.ClickEventUncheckedCreateInput | null {
  if (!input.merchantId) {
    return null;
  }

  return {
    product_id: input.productId,
    merchant_id: input.merchantId,
    source_page_type: input.source.sourcePageType ?? SourcePageType.OTHER,
    source_page_slug: input.source.sourcePageSlug,
    click_target_url: input.clickTargetUrl,
  };
}

export async function logOutboundClick(input: BuildClickEventDataInput): Promise<boolean> {
  if (!process.env.DATABASE_URL) {
    return false;
  }

  const data = buildClickEventData(input);
  if (!data) {
    return false;
  }

  try {
    const prisma = getPrismaClient();
    await prisma.clickEvent.create({ data });
    return true;
  } catch {
    // Click logging is best-effort; redirect should still continue.
    return false;
  }
}

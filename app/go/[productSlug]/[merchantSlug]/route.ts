import { type NextRequest, NextResponse } from "next/server";

import { logOutboundClick } from "@/lib/outbound/click-logger";
import { resolveOutboundTarget } from "@/lib/outbound/resolver";
import { parseOutboundSourceAttribution } from "@/lib/outbound/source-attribution";

export const dynamic = "force-dynamic";

interface ProductMerchantRouteParams {
  params: {
    productSlug: string;
    merchantSlug: string;
  };
}

function notFoundResponse() {
  return new NextResponse("Not Found", { status: 404 });
}

export async function GET(request: NextRequest, { params }: ProductMerchantRouteParams) {
  const result = await resolveOutboundTarget({
    productSlug: params.productSlug,
    merchantSlug: params.merchantSlug,
  });

  if (!result.ok) {
    return notFoundResponse();
  }

  const source = parseOutboundSourceAttribution(request.nextUrl.searchParams);

  await logOutboundClick({
    productId: result.target.productId,
    merchantId: result.target.merchantId,
    clickTargetUrl: result.target.targetUrl,
    source,
  });

  return NextResponse.redirect(result.target.targetUrl, { status: 307 });
}

import { type NextRequest, NextResponse } from "next/server";

import { logOutboundClick } from "@/lib/outbound/click-logger";
import { resolveOutboundTarget } from "@/lib/outbound/resolver";
import { parseOutboundSourceAttribution } from "@/lib/outbound/source-attribution";

export const dynamic = "force-dynamic";

interface ProductRouteParams {
  params: {
    productSlug: string;
  };
}

function notFoundResponse() {
  return new NextResponse("Not Found", { status: 404 });
}

export async function GET(request: NextRequest, { params }: ProductRouteParams) {
  const result = await resolveOutboundTarget({ productSlug: params.productSlug });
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

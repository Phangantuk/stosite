import type { Metadata } from "next";
import type { ReactNode } from "react";

import { SiteShell } from "@/components/layout/site-shell";
import { buildPageMetadata, PORTAL_SITE_NAME } from "@/lib/metadata";

import "./globals.css";

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: PORTAL_SITE_NAME,
    description: "Find the right hammock with catalog pages, finder flows, and practical buying guides.",
    path: "/",
    pageType: "home",
  }),
  title: {
    default: PORTAL_SITE_NAME,
    template: `%s | ${PORTAL_SITE_NAME}`,
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}

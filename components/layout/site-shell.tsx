import type { ReactNode } from "react";

import { Container } from "./container";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

interface SiteShellProps {
  children: ReactNode;
}

export function SiteShell({ children }: SiteShellProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 py-10 sm:py-12">
        <Container>{children}</Container>
      </main>
      <SiteFooter />
    </div>
  );
}

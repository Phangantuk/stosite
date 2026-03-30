import Link from "next/link";

import { PRIMARY_NAV } from "@/lib/navigation";

import { Container } from "./container";

export function SiteHeader() {
  return (
    <header className="border-b border-portal-border bg-white/80">
      <Container className="flex h-16 items-center justify-between gap-6">
        <Link href="/" className="text-sm font-semibold tracking-wide text-portal-text hover:text-portal-accent">
          Hammock Discovery
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-4 text-sm">
          {PRIMARY_NAV.map((item) => (
            <Link key={item.href} href={item.href} className="text-portal-text/80 hover:text-portal-accent">
              {item.label}
            </Link>
          ))}
        </nav>
      </Container>
    </header>
  );
}

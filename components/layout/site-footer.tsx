import Link from "next/link";

import { Container } from "./container";

export function SiteFooter() {
  return (
    <footer className="border-t border-portal-border bg-white">
      <Container className="flex flex-col gap-3 py-6 text-sm text-portal-text/70 sm:flex-row sm:items-center sm:justify-between">
        <p>Hammock Discovery Portal</p>
        <div className="flex gap-4">
          <Link href="/catalog" className="hover:text-portal-accent">
            Catalog
          </Link>
          <Link href="/finder" className="hover:text-portal-accent">
            Finder
          </Link>
          <Link href="/guides/getting-started" className="hover:text-portal-accent">
            Guides
          </Link>
        </div>
      </Container>
    </footer>
  );
}

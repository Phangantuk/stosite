interface CatalogEmptyStateProps {
  clearHref: string;
}

export function CatalogEmptyState({ clearHref }: CatalogEmptyStateProps) {
  return (
    <section className="rounded-xl border border-portal-border bg-white p-8 text-center">
      <h2 className="text-xl font-semibold">No Products Match These Filters</h2>
      <p className="mt-2 text-sm text-portal-text/70">Try broadening your filters or clear all constraints to browse the full catalog.</p>
      <a href={clearHref} className="mt-4 inline-block rounded-md bg-portal-accent px-4 py-2 text-sm font-medium text-white hover:bg-portal-text">
        Clear Filters
      </a>
    </section>
  );
}

import Link from "next/link";

import { buildCatalogHref } from "@/lib/catalog/query-params";
import type { CatalogPageData } from "@/lib/catalog/types";

interface CatalogPaginationProps {
  data: CatalogPageData;
}

function range(start: number, end: number): number[] {
  const numbers: number[] = [];
  for (let value = start; value <= end; value += 1) {
    numbers.push(value);
  }
  return numbers;
}

export function CatalogPagination({ data }: CatalogPaginationProps) {
  if (data.totalPages <= 1) {
    return null;
  }

  const current = data.query.page;
  const start = Math.max(1, current - 2);
  const end = Math.min(data.totalPages, current + 2);
  const pages = range(start, end);

  return (
    <nav aria-label="Pagination" className="mt-6 flex flex-wrap items-center justify-center gap-2">
      {data.hasPreviousPage ? (
        <Link
          href={buildCatalogHref(data.basePath, data.query, { page: current - 1 })}
          className="rounded-md border border-portal-border bg-white px-3 py-2 text-sm hover:border-portal-accent"
        >
          Previous
        </Link>
      ) : null}

      {pages.map((page) => (
        <Link
          key={page}
          href={buildCatalogHref(data.basePath, data.query, { page })}
          className={`rounded-md border px-3 py-2 text-sm ${
            page === current
              ? "border-portal-accent bg-portal-accent text-white"
              : "border-portal-border bg-white hover:border-portal-accent"
          }`}
        >
          {page}
        </Link>
      ))}

      {data.hasNextPage ? (
        <Link
          href={buildCatalogHref(data.basePath, data.query, { page: current + 1 })}
          className="rounded-md border border-portal-border bg-white px-3 py-2 text-sm hover:border-portal-accent"
        >
          Next
        </Link>
      ) : null}
    </nav>
  );
}

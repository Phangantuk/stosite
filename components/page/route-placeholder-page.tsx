import Link from "next/link";

import type { BreadcrumbItem } from "@/lib/route-helpers";

interface RoutePlaceholderPageProps {
  title: string;
  description: string;
  params: object;
  breadcrumbs?: BreadcrumbItem[];
}

export function RoutePlaceholderPage({ title, description, params, breadcrumbs = [] }: RoutePlaceholderPageProps) {
  return (
    <div className="space-y-6">
      {breadcrumbs.length > 0 ? (
        <nav aria-label="Breadcrumbs" className="flex flex-wrap gap-2 text-sm text-portal-text/70">
          {breadcrumbs.map((crumb, index) => (
            <span key={`${crumb.href}-${index}`} className="flex items-center gap-2">
              <Link href={crumb.href} className="hover:text-portal-accent">
                {crumb.label}
              </Link>
              {index < breadcrumbs.length - 1 ? <span>/</span> : null}
            </span>
          ))}
        </nav>
      ) : null}

      <section className="rounded-xl border border-portal-border bg-white p-6">
        <h1 className="text-2xl font-semibold">{title}</h1>
        <p className="mt-2 text-sm text-portal-text/70">{description}</p>

        <div className="mt-6 rounded-lg bg-portal-soft p-4">
          <p className="mb-3 text-sm font-medium">Route params</p>
          <pre className="overflow-x-auto text-xs">{JSON.stringify(params, null, 2)}</pre>
        </div>
      </section>
    </div>
  );
}

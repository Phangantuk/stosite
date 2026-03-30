import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

interface PageSectionProps {
  title: string;
  description?: string;
  children?: ReactNode;
  className?: string;
}

export function PageSection({ title, description, children, className }: PageSectionProps) {
  return (
    <section className={cn("rounded-xl border border-portal-border bg-white p-6", className)}>
      <header className="mb-4">
        <h2 className="text-lg font-semibold">{title}</h2>
        {description ? <p className="mt-1 text-sm text-portal-text/70">{description}</p> : null}
      </header>
      {children}
    </section>
  );
}

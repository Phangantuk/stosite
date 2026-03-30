import { PageSection } from "@/components/page/page-section";
import { buildHomeMetadata } from "@/lib/seo/metadata";

export const metadata = buildHomeMetadata();

export default function HomePage() {
  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-portal-border bg-white p-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-portal-text/60">Hammock Discovery Portal</p>
        <h1 className="mt-2 text-3xl font-semibold">Find the right hammock without endless tab-hopping.</h1>
        <p className="mt-3 max-w-2xl text-sm text-portal-text/75">
          This foundation route is intentionally lightweight and data-ready. Product pages, finder logic, taxonomy pages, and
          merchant routing will plug in on top of this shell.
        </p>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <PageSection title="Quick Intents" description="Fast paths for common user goals.">
          <ul className="space-y-2 text-sm text-portal-text/80">
            <li>Best for backpacking weekends</li>
            <li>Most comfortable two-person picks</li>
            <li>Rain-ready setups under budget limits</li>
          </ul>
        </PageSection>

        <PageSection title="Finder Entry" description="Launch guided selection flow by needs and constraints.">
          <p className="text-sm text-portal-text/80">Finder route is wired and ready for scoring logic in a later task.</p>
        </PageSection>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <PageSection title="Featured Decisions" description="Editorial and ranking slices like best picks and compare pages.">
          <p className="text-sm text-portal-text/80">Placeholder area for best lists and comparison templates.</p>
        </PageSection>

        <PageSection title="World Section" description="Browse taxonomy families by type, material, country, and use case.">
          <p className="text-sm text-portal-text/80">Taxonomy route families are created and dynamic slugs are ready.</p>
        </PageSection>
      </div>

      <PageSection title="Learning Section" description="Guides and educational content for setup, comfort, and safety.">
        <p className="text-sm text-portal-text/80">Guide route placeholders are active and metadata-ready.</p>
      </PageSection>
    </div>
  );
}

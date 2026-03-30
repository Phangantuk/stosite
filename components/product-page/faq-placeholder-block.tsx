import { PageSection } from "@/components/page/page-section";

export function ProductFaqPlaceholderBlock() {
  return (
    <PageSection title="FAQ" description="Placeholder for product-specific frequently asked questions.">
      <ul className="space-y-2 text-sm text-portal-text/80">
        <li>- Is this model suitable for beginner hammock users?</li>
        <li>- What setup conditions should buyers expect?</li>
        <li>- Which accessories are required versus included?</li>
      </ul>
    </PageSection>
  );
}

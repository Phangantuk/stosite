import type { CatalogPageData } from "@/lib/catalog/types";

import { getCatalogSortOptions } from "@/lib/catalog/query-params";

interface CatalogFilterFormProps {
  data: CatalogPageData;
}

const standSupportOptions = [
  { value: "", label: "Any" },
  { value: "included", label: "Stand Included" },
  { value: "compatible", label: "Stand Compatible" },
  { value: "freestanding", label: "No Trees Required" },
];

const booleanOptions = [
  { value: "", label: "Any" },
  { value: "true", label: "Yes" },
  { value: "false", label: "No" },
];

const indoorOutdoorOptions = [
  { value: "", label: "Any" },
  { value: "indoor", label: "Indoor" },
  { value: "outdoor", label: "Outdoor" },
  { value: "both", label: "Both" },
];

export function CatalogFilterForm({ data }: CatalogFilterFormProps) {
  const sortOptions = getCatalogSortOptions();

  return (
    <form action={data.basePath} method="GET" className="rounded-xl border border-portal-border bg-white p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold">Filters</h2>
        <a href={data.basePath} className="text-sm text-portal-accent hover:underline">
          Clear All
        </a>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <label className="text-sm">
          <span className="mb-1 block text-portal-text/75">Type</span>
          <select name="type" defaultValue={data.query.filters.type ?? ""} className="w-full rounded-md border border-portal-border px-3 py-2">
            <option value="">Any</option>
            {data.options.types.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="text-sm">
          <span className="mb-1 block text-portal-text/75">Use Case</span>
          <select
            name="use_case"
            defaultValue={data.query.filters.use_case ?? ""}
            className="w-full rounded-md border border-portal-border px-3 py-2"
          >
            <option value="">Any</option>
            {data.options.useCases.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="text-sm">
          <span className="mb-1 block text-portal-text/75">Material</span>
          <select
            name="material"
            defaultValue={data.query.filters.material ?? ""}
            className="w-full rounded-md border border-portal-border px-3 py-2"
          >
            <option value="">Any</option>
            {data.options.materials.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="text-sm">
          <span className="mb-1 block text-portal-text/75">Price Band</span>
          <select
            name="price_band"
            defaultValue={data.query.filters.price_band ?? ""}
            className="w-full rounded-md border border-portal-border px-3 py-2"
          >
            <option value="">Any</option>
            {data.options.priceBands.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="text-sm">
          <span className="mb-1 block text-portal-text/75">Sleeper Capacity</span>
          <select
            name="sleeper_capacity"
            defaultValue={data.query.filters.sleeper_capacity ? String(data.query.filters.sleeper_capacity) : ""}
            className="w-full rounded-md border border-portal-border px-3 py-2"
          >
            <option value="">Any</option>
            {data.options.sleeperCapacities.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="text-sm">
          <span className="mb-1 block text-portal-text/75">Stand Support</span>
          <select
            name="stand_support"
            defaultValue={data.query.filters.stand_support ?? ""}
            className="w-full rounded-md border border-portal-border px-3 py-2"
          >
            {standSupportOptions.map((option) => (
              <option key={option.value || "any"} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="text-sm">
          <span className="mb-1 block text-portal-text/75">Indoor/Outdoor</span>
          <select
            name="indoor_outdoor"
            defaultValue={data.query.filters.indoor_outdoor?.toLowerCase() ?? ""}
            className="w-full rounded-md border border-portal-border px-3 py-2"
          >
            {indoorOutdoorOptions.map((option) => (
              <option key={option.value || "any"} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="text-sm">
          <span className="mb-1 block text-portal-text/75">Bug Net</span>
          <select
            name="bug_net"
            defaultValue={data.query.filters.bug_net === null ? "" : String(data.query.filters.bug_net)}
            className="w-full rounded-md border border-portal-border px-3 py-2"
          >
            {booleanOptions.map((option) => (
              <option key={option.value || "any"} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="text-sm">
          <span className="mb-1 block text-portal-text/75">Handmade</span>
          <select
            name="handmade"
            defaultValue={data.query.filters.handmade === null ? "" : String(data.query.filters.handmade)}
            className="w-full rounded-md border border-portal-border px-3 py-2"
          >
            {booleanOptions.map((option) => (
              <option key={option.value || "any"} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="text-sm">
          <span className="mb-1 block text-portal-text/75">Sort</span>
          <select name="sort" defaultValue={data.query.sort} className="w-full rounded-md border border-portal-border px-3 py-2">
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="text-xs text-portal-text/60">Stand support MVP: included, compatible, or no trees required.</p>
        <button type="submit" className="rounded-md bg-portal-accent px-4 py-2 text-sm font-medium text-white hover:bg-portal-text">
          Apply
        </button>
      </div>
    </form>
  );
}

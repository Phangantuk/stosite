import { describe, expect, it } from "vitest";

import { parseFinderQuery } from "../../lib/finder/query-params";

describe("parseFinderQuery", () => {
  it("parses a valid submitted query", () => {
    const state = parseFinderQuery({
      run: "1",
      use_locations: ["camping", "travel"],
      who_for: "one-person",
      has_trees: "yes",
      need_stand: "no",
      priority: "portability",
      budget: "budget",
      natural_materials: "no_preference",
      outdoor_features: ["bug_net", "fast_dry"],
    });

    expect(state.submitted).toBe(true);
    expect(state.canRunEngine).toBe(true);
    expect(state.validationErrors).toHaveLength(0);
    expect(state.formValues.use_locations).toEqual(["camping", "travel"]);
    expect(state.formValues.outdoor_features).toEqual(["bug_net", "fast_dry"]);
  });

  it("returns validation errors for missing required answers", () => {
    const state = parseFinderQuery({
      run: "1",
      use_locations: "camping",
    });

    expect(state.submitted).toBe(true);
    expect(state.canRunEngine).toBe(false);
    expect(state.validationErrors.length).toBeGreaterThan(0);
  });

  it("drops unknown values safely", () => {
    const state = parseFinderQuery({
      run: "1",
      use_locations: ["camping", "moon-base"],
      who_for: "one-person",
      has_trees: "yes",
      need_stand: "no",
      priority: "balance",
      budget: "mid-range",
      natural_materials: "yes",
      outdoor_features: ["bug_net", "laser"],
    });

    expect(state.formValues.use_locations).toEqual(["camping"]);
    expect(state.formValues.outdoor_features).toEqual(["bug_net"]);
    expect(state.canRunEngine).toBe(true);
  });
});

import { describe, expect, it } from "vitest";

import { chooseCountryMatchBasis, getUseCaseGuidance } from "../../lib/taxonomy/rules";
import { buildSlugCandidates, slugifyTaxonomyValue } from "../../lib/taxonomy/slug";

describe("taxonomy slug helpers", () => {
  it("builds normalized slug candidates", () => {
    const candidates = buildSlugCandidates("spreader-bar-hammock");

    expect(candidates).toContain("spreader-bar-hammock");
    expect(candidates).toContain("spreader bar hammock");
    expect(candidates).toContain("spreader_bar_hammock");
  });

  it("slugifies raw taxonomy values", () => {
    expect(slugifyTaxonomyValue("Spreader Bar Hammock")).toBe("spreader-bar-hammock");
    expect(slugifyTaxonomyValue("Organic_Cotton")).toBe("organic-cotton");
  });
});

describe("country matching basis", () => {
  it("prefers active origin-country matches", () => {
    const basis = chooseCountryMatchBasis({
      activeOriginCount: 2,
      activeMadeCount: 5,
      anyOriginCount: 4,
      anyMadeCount: 6,
    });

    expect(basis).toBe("origin_country");
  });

  it("falls back to made_in_country when origin has no active match", () => {
    const basis = chooseCountryMatchBasis({
      activeOriginCount: 0,
      activeMadeCount: 3,
      anyOriginCount: 1,
      anyMadeCount: 5,
    });

    expect(basis).toBe("made_in_country");
  });

  it("returns null when no matches exist", () => {
    const basis = chooseCountryMatchBasis({
      activeOriginCount: 0,
      activeMadeCount: 0,
      anyOriginCount: 0,
      anyMadeCount: 0,
    });

    expect(basis).toBeNull();
  });
});

describe("use-case guidance", () => {
  it("returns specific camping guidance", () => {
    const guidance = getUseCaseGuidance("camping");
    expect(guidance.recommendedTypeHints).toContain("camping-hammock");
  });

  it("returns fallback guidance for unknown use-cases", () => {
    const guidance = getUseCaseGuidance("microgravity");
    expect(guidance.whatMatters.length).toBeGreaterThan(0);
    expect(guidance.commonMistakes.length).toBeGreaterThan(0);
  });
});

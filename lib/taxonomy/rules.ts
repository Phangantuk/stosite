export type CountryMatchBasis = "origin_country" | "made_in_country";

export function chooseCountryMatchBasis(input: {
  activeOriginCount: number;
  activeMadeCount: number;
  anyOriginCount: number;
  anyMadeCount: number;
}): CountryMatchBasis | null {
  if (input.activeOriginCount > 0) {
    return "origin_country";
  }

  if (input.activeMadeCount > 0) {
    return "made_in_country";
  }

  if (input.anyOriginCount > 0) {
    return "origin_country";
  }

  if (input.anyMadeCount > 0) {
    return "made_in_country";
  }

  return null;
}

interface UseCaseGuidance {
  whatMatters: string[];
  recommendedTypeHints: string[];
  commonMistakes: string[];
}

const USE_CASE_GUIDANCE: Record<string, UseCaseGuidance> = {
  camping: {
    whatMatters: ["Weather readiness", "Quick setup", "Bug protection"],
    recommendedTypeHints: ["camping-hammock", "gathered-end-hammock", "travel-hammock"],
    commonMistakes: ["Choosing heavy setups for mobile trips", "Skipping rain and bug planning"],
  },
  backpacking: {
    whatMatters: ["Pack weight", "Compact size", "Fast dry performance"],
    recommendedTypeHints: ["backpacking-hammock", "travel-hammock"],
    commonMistakes: ["Prioritizing plush comfort over trail weight", "Ignoring suspension simplicity"],
  },
  hiking: {
    whatMatters: ["Portability", "Durability", "Easy hanging options"],
    recommendedTypeHints: ["backpacking-hammock", "travel-hammock"],
    commonMistakes: ["Carrying oversized hammock systems", "Choosing slow-dry materials"],
  },
  backyard: {
    whatMatters: ["Comfort", "Ease of entry", "Stand compatibility"],
    recommendedTypeHints: ["backyard-hammock", "quilted-hammock", "spreader-bar-hammock"],
    commonMistakes: ["Buying ultralight travel models for long lounge sessions", "Overlooking stand footprint"],
  },
  garden: {
    whatMatters: ["Comfort profile", "Durability in outdoor conditions", "Visual fit"],
    recommendedTypeHints: ["backyard-hammock", "fabric-hammock", "spreader-bar-hammock"],
    commonMistakes: ["Ignoring weather exposure", "Using narrow one-person options for shared lounging"],
  },
  travel: {
    whatMatters: ["Fast setup", "Portability", "Versatility across anchors"],
    recommendedTypeHints: ["travel-hammock", "backpacking-hammock"],
    commonMistakes: ["Choosing heavy non-packable options", "Skipping anchor compatibility checks"],
  },
  indoor: {
    whatMatters: ["Anchor safety", "Comfort for longer sessions", "Space fit"],
    recommendedTypeHints: ["hammock-chair", "fabric-hammock", "brazilian-hammock"],
    commonMistakes: ["Overlooking indoor anchor limits", "Choosing outdoor-first materials without comfort testing"],
  },
  apartment: {
    whatMatters: ["Compact footprint", "Indoor anchor compatibility", "Comfort"],
    recommendedTypeHints: ["hammock-chair", "brazilian-hammock", "fabric-hammock"],
    commonMistakes: ["Buying oversized backyard-style frames", "Ignoring mounting constraints"],
  },
};

export function getUseCaseGuidance(slug: string): UseCaseGuidance {
  const normalized = slug.trim().toLowerCase();
  return (
    USE_CASE_GUIDANCE[normalized] ?? {
      whatMatters: ["Intended environment", "Capacity needs", "Setup method and anchors"],
      recommendedTypeHints: ["travel-hammock", "fabric-hammock", "camping-hammock"],
      commonMistakes: ["Focusing on one feature only", "Skipping setup and support compatibility checks"],
    }
  );
}

export function getMaterialCharacteristics(slug: string): string[] {
  const normalized = slug.trim().toLowerCase();

  if (normalized.includes("cotton") || normalized.includes("organic")) {
    return ["Soft comfort feel", "Good for relaxed lounging", "Usually less weather-tolerant than synthetics"];
  }

  if (normalized.includes("canvas")) {
    return ["Durable woven feel", "Stable comfort profile", "Can be heavier than lightweight technical fabrics"];
  }

  if (normalized.includes("nylon") || normalized.includes("parachute")) {
    return ["Lightweight and portable", "Fast drying", "Great fit for travel and backpacking setups"];
  }

  if (normalized.includes("polyester")) {
    return ["Weather-friendly durability", "Good UV and moisture handling", "Often used for all-around outdoor use"];
  }

  return ["Comfort and durability vary by weave", "Setup context matters as much as material choice", "Check weather and care requirements"];
}

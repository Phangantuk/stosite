import type { FinderAnswers, IdealTypeCandidate } from "./types";

function addScore(store: Map<string, { score: number; reasons: string[] }>, type: string, score: number, reason: string): void {
  const current = store.get(type);
  if (!current) {
    store.set(type, { score, reasons: [reason] });
    return;
  }

  current.score += score;
  current.reasons.push(reason);
}

const locationTypeRules: Record<string, Array<{ type: string; score: number; reason: string }>> = {
  camping: [
    { type: "camping-hammock", score: 8, reason: "Camping use points to dedicated camping designs." },
    { type: "gathered-end-hammock", score: 5, reason: "Gathered-end styles are common for camp setups." },
    { type: "travel-hammock", score: 4, reason: "Travel-oriented hammocks can cover campsite mobility." },
  ],
  backpacking: [
    { type: "backpacking-hammock", score: 10, reason: "Backpacking favors ultralight and compact hammock types." },
    { type: "travel-hammock", score: 6, reason: "Travel hammock formats usually pack small for backpack loads." },
    { type: "gathered-end-hammock", score: 4, reason: "Gathered-end builds remain common in lightweight kits." },
  ],
  hiking: [
    { type: "backpacking-hammock", score: 8, reason: "Hiking aligns with low-weight portable options." },
    { type: "travel-hammock", score: 7, reason: "Travel styles often work for short hiking overnights." },
  ],
  backyard: [
    { type: "backyard-hammock", score: 9, reason: "Backyard usage favors comfort-first leisure hammocks." },
    { type: "fabric-hammock", score: 6, reason: "Fabric options are common for home relaxation setups." },
    { type: "quilted-hammock", score: 5, reason: "Quilted models target home comfort over packability." },
    { type: "spreader-bar-hammock", score: 4, reason: "Spreader-bar profiles are often selected for backyard style." },
  ],
  garden: [
    { type: "backyard-hammock", score: 8, reason: "Garden use usually maps to leisure comfort categories." },
    { type: "spreader-bar-hammock", score: 5, reason: "Spreader-bar profiles suit scenic, open garden placement." },
    { type: "fabric-hammock", score: 5, reason: "Fabric hammocks are frequent picks for garden lounging." },
  ],
  beach: [
    { type: "travel-hammock", score: 7, reason: "Beach portability often benefits from travel-friendly hammocks." },
    { type: "camping-hammock", score: 4, reason: "Outdoor-ready camping hammocks can handle beach conditions." },
  ],
  apartment: [
    { type: "hammock-chair", score: 9, reason: "Apartment setups often prefer compact chair-style options." },
    { type: "fabric-hammock", score: 6, reason: "Fabric hammocks can fit indoor apartment comfort use." },
    { type: "brazilian-hammock", score: 6, reason: "Brazilian styles are common for indoor lifestyle use." },
  ],
  indoor: [
    { type: "hammock-chair", score: 8, reason: "Indoor placement often favors chair and lounge forms." },
    { type: "fabric-hammock", score: 6, reason: "Fabric constructions are typically softer for indoor comfort." },
    { type: "brazilian-hammock", score: 5, reason: "Brazilian profiles align with indoor comfort aesthetics." },
  ],
  travel: [
    { type: "travel-hammock", score: 10, reason: "Travel intent strongly points to travel-specific hammock formats." },
    { type: "backpacking-hammock", score: 6, reason: "Backpacking profiles overlap with travel packability goals." },
  ],
  family: [
    { type: "double-hammock", score: 7, reason: "Family usage increases interest in wider and higher-capacity options." },
    { type: "family-hammock", score: 8, reason: "Family intent maps naturally to family-capacity designs." },
  ],
  couple: [
    { type: "double-hammock", score: 9, reason: "Couple usage favors double-capacity hammock formats." },
  ],
  kids: [
    { type: "family-hammock", score: 6, reason: "Kids use implies stable capacity and family-friendly form factors." },
    { type: "fabric-hammock", score: 4, reason: "Fabric models are often selected for calmer home environments." },
  ],
  glamping: [
    { type: "quilted-hammock", score: 8, reason: "Glamping preferences often emphasize plush comfort experiences." },
    { type: "spreader-bar-hammock", score: 6, reason: "Spreader-bar styles support a resort-like lounging posture." },
    { type: "fabric-hammock", score: 5, reason: "Fabric constructions fit glamping comfort expectations." },
  ],
};

export function deriveIdealTypeCandidates(answers: FinderAnswers): IdealTypeCandidate[] {
  const store = new Map<string, { score: number; reasons: string[] }>();

  for (const location of answers.use_locations) {
    for (const rule of locationTypeRules[location] ?? []) {
      addScore(store, rule.type, rule.score, rule.reason);
    }
  }

  if (answers.who_for === "two-person") {
    addScore(store, "double-hammock", 6, "Two-person usage points to double-capacity hammock shapes.");
  }

  if (answers.who_for === "family-size") {
    addScore(store, "family-hammock", 10, "Family-size usage needs higher-capacity hammock designs.");
    addScore(store, "double-hammock", 4, "Large double variants can serve smaller family configurations.");
  }

  if (answers.need_stand === "yes" || answers.has_trees === "no") {
    addScore(store, "stand-compatible-hammock", 8, "Limited anchor options increase stand-compatible preference.");
    addScore(store, "freestanding-hammock", 7, "No-tree constraints increase freestanding suitability.");
  }

  if (answers.natural_materials === "yes") {
    addScore(store, "cotton-hammock", 7, "Natural material preference favors cotton-based constructions.");
    addScore(store, "canvas-hammock", 5, "Canvas options align with natural-material intent.");
    addScore(store, "organic-cotton-hammock", 6, "Organic cotton receives an extra boost for natural preference.");
  }

  if (answers.priority === "portability") {
    addScore(store, "travel-hammock", 5, "Portability priority boosts compact travel hammock profiles.");
    addScore(store, "backpacking-hammock", 6, "Portability priority favors backpacking-oriented options.");
  }

  if (answers.priority === "comfort") {
    addScore(store, "quilted-hammock", 4, "Comfort priority raises plush and stability-focused hammock types.");
    addScore(store, "fabric-hammock", 4, "Comfort preference supports softer fabric-first categories.");
  }

  return Array.from(store.entries())
    .map(([type, value]) => ({
      type,
      score: value.score,
      reasons: Array.from(new Set(value.reasons)),
    }))
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.type.localeCompare(b.type);
    })
    .slice(0, 8);
}

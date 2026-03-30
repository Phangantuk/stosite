import { EntityStatus, type Prisma } from "@prisma/client";
import type { Metadata } from "next";

import { getCatalogPageData } from "@/lib/catalog/catalog-loader";
import { humanizeSlug } from "@/lib/metadata";
import { buildTaxonomyMetadata } from "@/lib/seo/metadata";
import { getPrismaClient } from "@/lib/server/prisma";

import { getMaterialCharacteristics, getUseCaseGuidance, chooseCountryMatchBasis } from "./rules";
import { buildSlugCandidates, slugifyTaxonomyValue } from "./slug";
import type { TaxonomyFamily, TaxonomyLoaderInput, TaxonomyPageData, TaxonomyRelatedLink } from "./types";

interface ResolvedTaxonomyEntity {
  family: TaxonomyFamily;
  slug: string;
  displayName: string;
  title: string;
  intro: string;
  explanation: string;
  basisNote: string | null;
  whatMatters: string[];
  recommendedTypeHints: string[];
  commonMistakes: string[];
  extraWhere: Prisma.ProductWhereInput;
}

function stringFieldOr(field: "primary_type" | "primary_use_case" | "material_primary" | "material_secondary" | "origin_country" | "made_in_country", candidates: string[]): Prisma.ProductWhereInput[] {
  return candidates.map(
    (candidate) =>
      ({
        [field]: {
          equals: candidate,
          mode: "insensitive",
        },
      }) as Prisma.ProductWhereInput,
  );
}

function jsonArrayFieldOr(field: "secondary_types" | "secondary_use_cases", candidates: string[]): Prisma.ProductWhereInput[] {
  return candidates.map(
    (candidate) =>
      ({
        [field]: {
          array_contains: [candidate],
        },
      }) as Prisma.ProductWhereInput,
  );
}

function buildWhereForFamily(family: TaxonomyFamily, candidates: string[]): Prisma.ProductWhereInput {
  if (family === "types") {
    return {
      OR: [...stringFieldOr("primary_type", candidates), ...jsonArrayFieldOr("secondary_types", candidates)],
    };
  }

  if (family === "use-cases") {
    return {
      OR: [...stringFieldOr("primary_use_case", candidates), ...jsonArrayFieldOr("secondary_use_cases", candidates)],
    };
  }

  if (family === "materials") {
    return {
      OR: [...stringFieldOr("material_primary", candidates), ...stringFieldOr("material_secondary", candidates)],
    };
  }

  return {
    OR: [...stringFieldOr("origin_country", candidates), ...stringFieldOr("made_in_country", candidates)],
  };
}

function buildCountryWhere(candidates: string[], basis: "origin_country" | "made_in_country"): Prisma.ProductWhereInput {
  return {
    OR: stringFieldOr(basis, candidates),
  };
}

function buildTypeContent(displayName: string, slug: string) {
  return {
    title: `${displayName} Hammocks`,
    intro: `Browse active ${displayName.toLowerCase()} hammocks and compare practical options by fit, features, and budget.`,
    explanation: `This page includes products where "${slug}" appears as a primary type or secondary type signal.`,
    whatMatters: ["Comfort profile and lay style", "Expected setup environment", "Portability versus lounge-first comfort"],
    recommendedTypeHints: [slug],
    commonMistakes: ["Choosing by look only instead of use context", "Ignoring setup compatibility with stands or anchors"],
  };
}

function buildUseCaseContent(displayName: string, slug: string) {
  const guidance = getUseCaseGuidance(slug);
  return {
    title: `Best Hammocks For ${displayName}`,
    intro: `Find active hammocks matched to ${displayName.toLowerCase()} usage, with emphasis on setup fit and practical performance.`,
    explanation: `This page includes products where "${slug}" appears as a primary or secondary use-case signal.`,
    whatMatters: guidance.whatMatters,
    recommendedTypeHints: guidance.recommendedTypeHints,
    commonMistakes: guidance.commonMistakes,
  };
}

function buildMaterialContent(displayName: string, slug: string) {
  const traits = getMaterialCharacteristics(slug);
  return {
    title: `${displayName} Hammocks`,
    intro: `Explore active hammock products that use ${displayName.toLowerCase()} as a primary or secondary material.`,
    explanation: `Material traits can change comfort, portability, and weather behavior. Use this page to compare ${displayName.toLowerCase()} options quickly.`,
    whatMatters: traits,
    recommendedTypeHints: [],
    commonMistakes: ["Assuming all weaves of one material behave the same", "Ignoring care and weather exposure needs"],
  };
}

function buildCountryContent(displayName: string, basis: "origin_country" | "made_in_country") {
  const basisText =
    basis === "origin_country"
      ? "Matching products are based on `origin_country` for this page."
      : "Matching products are based on `made_in_country` for this page.";

  return {
    title: `Hammocks From ${displayName}`,
    intro: `Browse active hammock products connected to ${displayName}.`,
    explanation: "Country pages help users browse products by production-origin context and manufacturing signals.",
    basisNote: basisText,
    whatMatters: ["Manufacturing transparency", "Material/process consistency", "Availability and shipping coverage"],
    recommendedTypeHints: [],
    commonMistakes: ["Treating country alone as a quality guarantee", "Skipping product-level feature and setup checks"],
  };
}

function buildRelatedLinks(family: TaxonomyFamily, slug: string, products: Array<{ primaryType: string; primaryUseCase: string | null }>, recommendedTypeHints: string[]): TaxonomyRelatedLink[] {
  const links: TaxonomyRelatedLink[] = [{ label: "Run Finder", href: "/finder" }];

  if (family === "types") {
    const useCases = Array.from(new Set(products.map((product) => product.primaryUseCase).filter((value): value is string => Boolean(value)))).slice(0, 2);
    for (const useCase of useCases) {
      const useCaseSlug = slugifyTaxonomyValue(useCase);
      links.push({ label: `Use Case: ${humanizeSlug(useCaseSlug)}`, href: `/use-cases/${useCaseSlug}` });
    }
  }

  if (family === "use-cases") {
    for (const typeHint of recommendedTypeHints.slice(0, 3)) {
      const typeSlug = slugifyTaxonomyValue(typeHint);
      links.push({ label: `Type: ${humanizeSlug(typeSlug)}`, href: `/types/${typeSlug}` });
    }
  }

  if (family === "materials") {
    const types = Array.from(new Set(products.map((product) => product.primaryType))).slice(0, 2);
    for (const type of types) {
      const typeSlug = slugifyTaxonomyValue(type);
      links.push({ label: `Type: ${humanizeSlug(typeSlug)}`, href: `/types/${typeSlug}` });
    }
  }

  if (family === "countries") {
    links.push({ label: "Browse Catalog", href: "/catalog" });
  }

  return Array.from(new Map(links.map((link) => [link.href, link])).values()).slice(0, 5);
}

async function resolveTaxonomyEntity(family: TaxonomyFamily, slug: string): Promise<ResolvedTaxonomyEntity | null> {
  if (!process.env.DATABASE_URL) {
    const displayName = humanizeSlug(slug);
    const baseContent =
      family === "types"
        ? buildTypeContent(displayName, slug)
        : family === "use-cases"
          ? buildUseCaseContent(displayName, slug)
          : family === "materials"
            ? buildMaterialContent(displayName, slug)
            : buildCountryContent(displayName, "origin_country");

    return {
      family,
      slug,
      displayName,
      title: baseContent.title,
      intro: baseContent.intro,
      explanation: baseContent.explanation,
      basisNote: "Matching is unavailable while database connection is missing.",
      whatMatters: baseContent.whatMatters,
      recommendedTypeHints: baseContent.recommendedTypeHints,
      commonMistakes: baseContent.commonMistakes,
      extraWhere: buildWhereForFamily(family, buildSlugCandidates(slug)),
    };
  }

  const candidates = buildSlugCandidates(slug);
  if (candidates.length === 0) {
    return null;
  }

  const prisma = getPrismaClient();

  if (family === "countries") {
    const originWhere = buildCountryWhere(candidates, "origin_country");
    const madeWhere = buildCountryWhere(candidates, "made_in_country");

    const [anyOriginCount, anyMadeCount, activeOriginCount, activeMadeCount] = await Promise.all([
      prisma.product.count({ where: originWhere }),
      prisma.product.count({ where: madeWhere }),
      prisma.product.count({ where: { AND: [{ status: EntityStatus.ACTIVE }, originWhere] } }),
      prisma.product.count({ where: { AND: [{ status: EntityStatus.ACTIVE }, madeWhere] } }),
    ]);

    const basis = chooseCountryMatchBasis({
      activeOriginCount,
      activeMadeCount,
      anyOriginCount,
      anyMadeCount,
    });

    if (!basis) {
      return null;
    }

    const displayName = humanizeSlug(slug);
    const content = buildCountryContent(displayName, basis);

    return {
      family,
      slug,
      displayName,
      title: content.title,
      intro: content.intro,
      explanation: content.explanation,
      basisNote: content.basisNote,
      whatMatters: content.whatMatters,
      recommendedTypeHints: content.recommendedTypeHints,
      commonMistakes: content.commonMistakes,
      extraWhere: buildCountryWhere(candidates, basis),
    };
  }

  const matchWhere = buildWhereForFamily(family, candidates);
  const anyCount = await prisma.product.count({ where: matchWhere });
  if (anyCount === 0) {
    return null;
  }

  const displayName = humanizeSlug(slug);
  const content =
    family === "types"
      ? buildTypeContent(displayName, slug)
      : family === "use-cases"
        ? buildUseCaseContent(displayName, slug)
        : buildMaterialContent(displayName, slug);

  return {
    family,
    slug,
    displayName,
    title: content.title,
    intro: content.intro,
    explanation: content.explanation,
    basisNote: null,
    whatMatters: content.whatMatters,
    recommendedTypeHints: content.recommendedTypeHints,
    commonMistakes: content.commonMistakes,
    extraWhere: matchWhere,
  };
}

export async function getTaxonomyPageMetadata(family: TaxonomyFamily, slug: string): Promise<Metadata> {
  const resolved = await resolveTaxonomyEntity(family, slug);

  if (!resolved) {
    return buildTaxonomyMetadata({
      family,
      slug,
      title: `${humanizeSlug(slug)} Hammocks`,
      description: "Taxonomy page for hammock discovery.",
    });
  }

  return buildTaxonomyMetadata({
    family,
    slug,
    title: resolved.title,
    description: resolved.intro,
  });
}

export async function getTaxonomyPageData(input: TaxonomyLoaderInput): Promise<TaxonomyPageData | null> {
  const resolved = await resolveTaxonomyEntity(input.family, input.slug);
  if (!resolved) {
    return null;
  }

  const basePath = `/${input.family}/${input.slug}`;
  const listing = await getCatalogPageData(input.searchParams, {
    basePath,
    extraWhere: resolved.extraWhere,
  });

  const relatedLinks = buildRelatedLinks(
    input.family,
    input.slug,
    listing.products.map((product) => ({
      primaryType: product.primaryType,
      primaryUseCase: product.primaryUseCase,
    })),
    resolved.recommendedTypeHints,
  );

  return {
    family: input.family,
    slug: input.slug,
    title: resolved.title,
    intro: resolved.intro,
    explanation: resolved.explanation,
    basisNote: resolved.basisNote,
    whatMatters: resolved.whatMatters,
    recommendedTypeHints: resolved.recommendedTypeHints,
    commonMistakes: resolved.commonMistakes,
    relatedLinks,
    listing,
  };
}

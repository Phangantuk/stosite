import "dotenv/config";

import { readFile } from "node:fs/promises";
import path from "node:path";

import { createPrismaClient } from "../lib/prisma";
import { importCatalogFromCsv } from "../import/service";

interface CliArgs {
  filePath: string;
  dryRun: boolean;
}

function parseArgs(argv: string[]): CliArgs {
  let filePath = "";
  let dryRun = false;

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];

    if (arg === "--file") {
      filePath = argv[index + 1] ?? "";
      index += 1;
      continue;
    }

    if (arg === "--dry-run") {
      dryRun = true;
    }
  }

  if (!filePath) {
    throw new Error("Missing required argument: --file <path-to-csv>");
  }

  return {
    filePath,
    dryRun,
  };
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const absolutePath = path.resolve(process.cwd(), args.filePath);
  const content = await readFile(absolutePath, "utf8");

  const prisma = args.dryRun ? null : createPrismaClient();

  try {
    const summary = await importCatalogFromCsv(content, prisma, { dryRun: args.dryRun });
    // eslint-disable-next-line no-console
    console.log(JSON.stringify(summary, null, 2));
  } finally {
    if (prisma) {
      await prisma.$disconnect();
    }
  }
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : "Unknown import failure.";
  // eslint-disable-next-line no-console
  console.error(`Import failed: ${message}`);
  process.exitCode = 1;
});

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

declare global {
  // eslint-disable-next-line no-var
  var __prismaClient: PrismaClient | undefined;
}

let productionClient: PrismaClient | undefined;

function createClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("DATABASE_URL is required to initialize PrismaClient.");
  }

  const adapter = new PrismaPg({ connectionString });
  return new PrismaClient({ adapter });
}

export function getPrismaClient(): PrismaClient {
  if (process.env.NODE_ENV === "production") {
    if (!productionClient) {
      productionClient = createClient();
    }
    return productionClient;
  }

  if (!globalThis.__prismaClient) {
    globalThis.__prismaClient = createClient();
  }

  return globalThis.__prismaClient;
}

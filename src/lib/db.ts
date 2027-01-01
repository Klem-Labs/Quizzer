import { PrismaNeon, PrismaNeonHttp } from "@prisma/adapter-neon";
import { PrismaClient } from "@/generated/prisma/client";

function getConnectionString(): string {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set. See .env.example.");
  }
  return connectionString;
}

function createHttpClient() {
  return new PrismaClient({
    adapter: new PrismaNeonHttp(getConnectionString(), {}),
  });
}

function createTxClient() {
  return new PrismaClient({
    adapter: new PrismaNeon({ connectionString: getConnectionString() }),
  });
}

// Reuse clients across hot reloads so development does not exhaust connections.
const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  prismaTx?: PrismaClient;
};

/** Fast HTTP-based client for all reads and single-statement writes (avoids WS cold start). */
export const prisma = globalForPrisma.prisma ?? createHttpClient();

/** Lazily initialized WebSocket client strictly for multi-statement transactions. */
export function getPrismaTx(): PrismaClient {
  if (!globalForPrisma.prismaTx) {
    globalForPrisma.prismaTx = createTxClient();
  }
  return globalForPrisma.prismaTx;
}

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

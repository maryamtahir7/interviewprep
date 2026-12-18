import "server-only";
import { PrismaClient } from "@prisma/client";
import { getDatabaseUrl, isPostgresUrl } from "@/lib/env";

const globalForPrisma = globalThis;

function createPrismaClient() {
  const url = getDatabaseUrl();
  if (!url) {
    throw new Error(
      "DATABASE_URL is not configured. Add your Neon PostgreSQL connection string to .env or .env.local.",
    );
  }
  if (!isPostgresUrl(url)) {
    throw new Error(
      "DATABASE_URL must start with postgresql:// or postgres://. Check your .env file and ensure no OS environment variable overrides it.",
    );
  }
  return new PrismaClient({
    datasources: { db: { url } },
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });
}

export function getPrisma() {
  if (!globalForPrisma.__prisma) {
    globalForPrisma.__prisma = createPrismaClient();
  }
  return globalForPrisma.__prisma;
}

export const prisma = new Proxy(
  {},
  {
    get(_target, prop) {
      return getPrisma()[prop];
    },
  },
);

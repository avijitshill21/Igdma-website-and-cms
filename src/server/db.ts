import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

/**
 * Shared PrismaClient singleton to prevent connection pool exhaustion
 * across Next.js hot reloads in development.
 */
export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}

export interface DatabaseHealthResult {
  connected: boolean;
  configured: boolean;
  latencyMs?: number;
  message: string;
}

/**
 * Safely verifies database connectivity using a lightweight SELECT 1 query.
 * Never logs or returns connection strings or credentials.
 */
export async function checkDatabaseConnection(): Promise<DatabaseHealthResult> {
  if (!process.env.DATABASE_URL) {
    return {
      connected: false,
      configured: false,
      message: "DATABASE_URL is not configured in environment variables.",
    };
  }

  const start = Date.now();
  try {
    await db.$queryRaw`SELECT 1`;
    return {
      connected: true,
      configured: true,
      latencyMs: Date.now() - start,
      message: "Database connection verified.",
    };
  } catch {
    return {
      connected: false,
      configured: true,
      message: "Unable to reach the configured database server.",
    };
  }
}

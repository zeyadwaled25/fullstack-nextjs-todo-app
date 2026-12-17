import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

function createPrismaClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not set. Create a free Postgres database on Neon (https://neon.com) " +
        "and add its connection string to .env (see .env.example)."
    );
  }

  // Small pool: on Vercel every serverless instance gets its own pool, and the
  // Neon pooled endpoint (PgBouncer) handles fan-out on the database side.
  const adapter = new PrismaPg({
    connectionString,
    max: 5,
    // Neon's free compute scales to zero; the first query after idle wakes it
    // up, which can take a moment. Give it enough time instead of failing.
    connectionTimeoutMillis: 15_000,
    idleTimeoutMillis: 30_000,
  });

  return new PrismaClient({ adapter });
}

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

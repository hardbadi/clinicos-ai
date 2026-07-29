import "server-only";

import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

// Prisma 7 removed the built-in query engine binary — PrismaClient must be
// constructed with a driver adapter now, there's no zero-arg fallback.
// See docs/PRISMA-7-NOTES.md.

declare global {
  var __clinicosPgPool: Pool | undefined;
  var __clinicosPrisma: PrismaClient | undefined;
}

function createPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set. Copy .env.example to .env and fill it in.");
  }
  return new Pool({ connectionString });
}

// Cache the pool and client on `global` in development so Next.js's hot
// reload (which re-evaluates modules but keeps the Node process alive)
// doesn't open a new connection pool on every save.
const pool = global.__clinicosPgPool ?? createPool();
const adapter = new PrismaPg(pool);

export const prisma =
  global.__clinicosPrisma ??
  new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  global.__clinicosPgPool = pool;
  global.__clinicosPrisma = prisma;
}

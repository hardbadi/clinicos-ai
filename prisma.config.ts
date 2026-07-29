// Prisma 7 moved CLI/migration connection config out of schema.prisma
// and into this file. The app's runtime client (src/lib/db/prisma.ts)
// is configured separately via a driver adapter — this file is only
// read by the Prisma CLI (generate, migrate, studio, db push, etc).
import "dotenv/config";
import { defineConfig } from "prisma/config";

// Supabase gives you two connection strings: a pooled one (port 6543, via
// pgbouncer) for the app at runtime, and a direct one (port 5432) for
// schema changes. Migrations need the direct connection — pooled
// connections don't support the session-level locks Prisma Migrate uses.
// DIRECT_URL falls back to DATABASE_URL so a single local Postgres
// instance (no pooler, one connection string) still works out of the box.
const migrationUrl = process.env.DIRECT_URL ?? process.env.DATABASE_URL;

if (!migrationUrl) {
  throw new Error(
    "Set DATABASE_URL (and, for Supabase, DIRECT_URL) in .env before running Prisma CLI commands.",
  );
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: migrationUrl,
  },
});

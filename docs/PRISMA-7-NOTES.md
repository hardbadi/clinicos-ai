# Prisma 7 on Next.js 16 — what's different and why

Prisma 7 changed enough that following the official "upgrade to v7" guide
literally breaks on Next.js 16 with Turbopack. This is what we actually
did, and why, since this exact combination has bitten this project before.

## The four things that changed

1. **No more connection string in `schema.prisma`.** The `datasource`
   block only declares `provider = "postgresql"` now. The actual URL
   lives in `prisma.config.ts` (used by the CLI: generate, migrate,
   studio) and is passed separately to the runtime client via a driver
   adapter (`src/lib/db/prisma.ts`).

2. **`PrismaClient` requires a driver adapter — no zero-arg
   constructor.** `new PrismaClient()` throws
   `PrismaClient needs to be constructed with a non-empty, valid
PrismaClientOptions`. We use `@prisma/adapter-pg` with a `pg.Pool`.

3. **The generator provider stays `"prisma-client-js"`, not the new
   `"prisma-client"`.** Prisma's own docs point people at
   `"prisma-client"`, Prisma 7's new default. On Next.js 16 with
   Turbopack (the default bundler as of 16), that generator's ESM output
   structure breaks module resolution during SSR:
   `Cannot find module '.prisma/client/default'`. Sticking with
   `"prisma-client-js"` keeps client output in the classic
   `node_modules/.prisma/client` location, which Turbopack resolves
   correctly. Functionally identical client — this is purely an output-
   path difference. Revisit this once Turbopack/Prisma close the gap
   upstream.

4. **`next.config.ts` needs to externalize Prisma.** `serverExternalPackages:
["@prisma/client", "pg"]` tells Next.js not to bundle these — they're
   resolved from `node_modules` at runtime instead, which sidesteps the
   Turbopack resolution issue entirely. The `turbopack.resolveAlias` entry
   for `.prisma/client/default` is a second safety net if that's still not
   enough in your environment. (Note: this is the top-level `turbopack` key
   in Next.js 16 — `experimental.turbo` from Next.js 15 was promoted out of
   experimental and renamed.)

## Migrations need a direct (non-pooled) connection

If you're on Supabase: `DATABASE_URL` (port 6543, pgbouncer) is what the
app uses at runtime — connection pooling is exactly what you want under
real traffic. `DIRECT_URL` (port 5432) is what `prisma.config.ts` uses for
migrations, because Prisma Migrate needs session-level advisory locks
that a transaction-mode pooler doesn't support. Both are required in
production; for a local, non-pooled Postgres instance they can be
identical (see `.env.example`).

## What we could not verify in this build

This sandbox's network egress is limited to a fixed allowlist
(npm, GitHub, PyPI, crates.io) — it does not include
`binaries.prisma.sh`, which is where Prisma's schema-engine binary is
hosted. That binary is required for `prisma generate`, `prisma
validate`, and `prisma migrate *`, so **none of those commands could be
run in this environment**, and `@prisma/client`'s generated types
(`.prisma/client/*`) don't exist yet in this checkout.

Run this once, locally or in CI (both have normal internet access):

```bash
npx prisma generate
```

After that, `npm run typecheck` and `npm run build` should be clean.
Everything in this codebase was written against Prisma 7's actual,
current API (confirmed via Prisma's own docs and changelog at build
time) — the `Cannot find module '.prisma/client/default'` error you'd
see before running `generate` is expected and specific to this one
missing step, not a sign of a deeper problem.

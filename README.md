# ClinicOS AI

The AI Operating System for Modern Clinics & Dental Practices.

This is the **Phase 2** foundation: project setup, database, authentication
and multi-tenancy, the dashboard shell, the landing page, and the design
system. No business modules yet — Patient Management starts Phase 3. See
`ClinicOS-AI-Phase1.md` for the full architecture this build follows.

## Stack

Next.js 16 · React 19 · TypeScript (strict) · Tailwind CSS v4 · shadcn/ui
(hand-authored, see below) · Prisma 7 · Supabase Postgres · Clerk v7 ·
TanStack Query/Table · React Hook Form + Zod · Framer Motion.

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Set up Supabase

Create a project at [supabase.com](https://supabase.com), then grab two
connection strings from Project Settings → Database: the pooled one
(port 6543) and the direct one (port 5432).

### 3. Set up Clerk

Create an application at [clerk.com](https://clerk.com) with
**Organizations** enabled (Configure → Organizations). Then, before
inviting any staff:

1. Go to **Organization Settings → Roles** and create four custom roles
   with these exact keys: `org:owner`, `org:doctor`, `org:receptionist`,
   `org:assistant`. (Clerk's built-in `org:admin` / `org:member` also
   work as a fallback — see `src/app/api/webhooks/clerk/route.ts` — but
   the custom roles are what map to this app's actual Owner / Doctor /
   Receptionist / Assistant permissions.)
2. Go to **Webhooks**, add an endpoint at
   `https://<your-domain>/api/webhooks/clerk`, and subscribe to:
   `organization.created`, `organization.updated`, `organization.deleted`,
   `organizationMembership.created`, `organizationMembership.updated`,
   `organizationMembership.deleted`, `user.updated`, `user.deleted`.
   Copy the signing secret into `CLERK_WEBHOOK_SIGNING_SECRET`.
   Locally, use the Clerk CLI or ngrok to tunnel this endpoint — Clerk
   can't reach `localhost` directly.

### 4. Configure environment variables

```bash
cp .env.example .env
```

Fill in the Supabase and Clerk values from steps 2–3.

### 5. Generate the Prisma client and run migrations

```bash
npx prisma generate
npx prisma migrate dev --name init
```

Then, once (Row Level Security is a defense-in-depth layer, not yet
wired to a dedicated low-privilege role — see the comment block at the
top of `prisma/rls-policies.sql` before running this in production):

```bash
psql "$DIRECT_URL" -f prisma/rls-policies.sql
```

### 6. Run the app

```bash
npm run dev
```

Visit `http://localhost:3000`. Sign up, create your clinic (this fires
`organization.created`, which the webhook turns into a `Clinic` row —
give it a second on first load), and you'll land on the dashboard shell.

## Scripts

| Command                           | Does                             |
| --------------------------------- | -------------------------------- |
| `npm run dev`                     | Start the dev server (Turbopack) |
| `npm run build`                   | Production build                 |
| `npm run lint`                    | ESLint                           |
| `npm run typecheck`               | `tsc --noEmit`                   |
| `npm run format` / `format:check` | Prettier                         |
| `npm run db:generate`             | `prisma generate`                |
| `npm run db:migrate`              | `prisma migrate dev`             |
| `npm run db:studio`               | Prisma Studio                    |

## Project structure

```
prisma/schema.prisma       Full Phase 1 data model
prisma.config.ts           Prisma 7 CLI config (connection strings live here, not schema.prisma)
prisma/rls-policies.sql    RLS reference — see the file header before running it
src/proxy.ts               Clerk auth (Next.js 16's renamed middleware)
src/lib/db/                Prisma client (driver-adapter pattern) + multi-tenancy helpers
src/lib/auth/              RBAC permission matrix, current-user helper, Clerk role mapping
src/app/(marketing)/       Public landing page
src/app/(auth)/            Sign in / sign up (Clerk-hosted)
src/app/(dashboard)/       Authenticated app shell
src/app/api/webhooks/clerk Keeps Clinic/User rows in sync with Clerk
src/components/ui/         Design-system primitives (button, card, table, dialog, form, ...)
src/components/dashboard/  Sidebar, top nav, search, notifications, org switcher, user menu
src/components/marketing/  Landing page sections
docs/                      Notes on the Prisma 7 and Next.js 16 specifics this build depends on
```

### Auth redirect flow (fixed after Phase 2 QA)

If you're wondering why sign-in lands you in `/dashboard` instead of back
on the marketing page: three things have to work together, and Phase 2's
first pass only wired two of them —

1. `.env` sets `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL=/dashboard`
   (and the sign-up equivalent) — otherwise Clerk's `<SignIn>`/`<SignUp>`
   fall back to their default target, `/`.
2. `(marketing)/page.tsx` redirects an already-signed-in visitor away
   from `/` to `/dashboard` — "/" is intentionally public (signed-out
   visitors need to see it), so nothing else forces this.
3. `(dashboard)/layout.tsx` distinguishes three states instead of one:
   fully ready, no active Clerk organization yet (→ `OrganizationGate`,
   which auto-selects a single existing membership or lets Clerk's
   `<OrganizationList>` handle create/pick), and an active organization
   whose `Clinic`/`User` row hasn't synced yet (→ `SyncPendingScreen`,
   which polls for ~15s and then shows the exact org ID and likely cause
   instead of spinning forever).

## Known limitations going into Phase 3

- **Prisma CLI couldn't be run in the build sandbox.** This repo was
  assembled in a network-restricted environment that couldn't reach
  `binaries.prisma.sh`. Run `npx prisma generate` as your first step —
  see `docs/PRISMA-7-NOTES.md` for the full explanation. Every other
  verification step (`lint`, a real local-Postgres schema push, `build`
  for everything not touching `@prisma/client` types) was run for real.
- **RLS policies are written and functionally verified against a real
  Postgres 16 instance** (zero cross-tenant reads, rejected cross-tenant
  writes — see the test in `prisma/rls-policies.sql`'s header) **but not
  yet the enforced boundary in this app**, since that requires a
  dedicated low-privilege Postgres role the app connects through instead
  of the table-owning role. Application-level tenant scoping
  (`withTenant()`) is the real boundary today.
- **One Clerk user = one clinic**, by the current schema (`clerkUserId`
  is globally unique on `User`). A doctor working at two clinics isn't
  representable yet — would need `@@unique([clinicId, clerkUserId])`
  instead. Flagging rather than changing the approved Phase 1 schema
  without sign-off.
- **Pricing numbers on the landing page are placeholders** (₹2,999 /
  ₹7,999, marked in `src/components/marketing/pricing.tsx`) — swap
  before this goes live.
- Two moderate `npm audit` advisories are transitive (Prisma's internal
  dev-server dependency, and a PostCSS version bundled inside `next`
  itself) — no fix available yet that doesn't mean downgrading Prisma to
  6.x, which would undo this phase. Worth re-checking on the next
  `npm update`.

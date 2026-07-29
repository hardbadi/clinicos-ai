# Next.js 16 — what changed that affects this codebase

Next.js 16 ships its own breaking-changes guide inside the installed
package (`node_modules/next/dist/docs/01-app/02-guides/upgrading/version-16.md`)
— genuinely worth reading before writing code against a fresh 16.x
install, since some of it isn't reflected in older training data or
tutorials yet. The points below are the ones that actually shaped this
codebase.

## `middleware.ts` → `proxy.ts`

The file convention (and the exported function) is renamed. We have
`src/proxy.ts`, not `src/middleware.ts`. The `edge` runtime is not
supported in `proxy` — it always runs on `nodejs`, which is what Clerk's
`clerkMiddleware()` needs anyway, so this cost us nothing.

## Turbopack is the default bundler now

`next dev` and `next build` both use Turbopack unless you pass
`--webpack`. This is _why_ the Prisma generator-provider issue in
`docs/PRISMA-7-NOTES.md` exists at all — it wouldn't happen under Webpack.
The `turbopack` config key is top-level in `next.config.ts` now
(`experimental.turbopack` from 15 was promoted out of experimental).

## `next lint` is gone

`next build` no longer runs linting, and there's no `next lint` command
to fall back to. `package.json`'s `lint` script calls the ESLint CLI
directly (`eslint .`), against the flat config in `eslint.config.mjs`
that `create-next-app` already scaffolds correctly for this version.

## Async Request APIs are now strictly async, no exceptions

`cookies()`, `headers()`, `draftMode()`, and `params`/`searchParams` in
pages, layouts, and route handlers only exist as Promises now — the
"temporary" synchronous fallback Next.js 15 kept for backward
compatibility is gone. Nothing in Phase 2 reads dynamic route params yet
(that starts in Phase 3, e.g. `patients/[patientId]`), but this is the
first thing to get right when it does — see the `PageProps<'/route'>`
helper type Next.js's typegen produces, rather than typing params by hand.

## `next/image`

`images.domains` is deprecated in favor of `images.remotePatterns`
(configured in `next.config.ts` for Clerk avatar URLs already). Local
images referenced with a query string need an explicit
`images.localPatterns` entry — not used yet, but worth knowing before
someone adds `<Image src="/logo.svg?v=2">` and gets a confusing build
error.

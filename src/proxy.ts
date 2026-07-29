// Next.js 16 renamed the `middleware` file convention to `proxy` — this
// file is the direct successor to middleware.ts. See
// docs/NEXTJS-16-NOTES.md.
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

// Everything NOT listed here is public by default — clerkMiddleware()
// protects nothing on its own. Marketing pages, sign-in/sign-up, and the
// Clerk + future webhook routes (which authenticate via signature, not
// a session) all stay outside this matcher.
const isProtectedRoute = createRouteMatcher(["/dashboard(.*)", "/portal(.*)"]);

export default clerkMiddleware(async (authFn, request) => {
  if (isProtectedRoute(request)) {
    await authFn.protect();
  }
});

export const config = {
  matcher: [
    // Skip Next.js internals and static files, unless referenced in a
    // search param (Clerk's recommended default matcher).
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
    "/__clerk/(.*)",
  ],
};

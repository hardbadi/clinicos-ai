import "server-only";

import { cache } from "react";
import type { Prisma, PrismaClient } from "@prisma/client";
import { auth } from "@clerk/nextjs/server";

import { prisma } from "@/lib/db/prisma";

/**
 * Prisma transaction client — same query API as `prisma`, scoped to one
 * transaction. This is the type every tenant-scoped query function should
 * accept, so it can only ever run inside `withTenant`.
 */
export type TenantClient = Omit<
  PrismaClient,
  "$connect" | "$disconnect" | "$on" | "$transaction" | "$use" | "$extends"
>;

export class NoActiveOrganizationError extends Error {
  constructor() {
    super("The signed-in user has no active Clerk organization selected for this session.");
    this.name = "NoActiveOrganizationError";
  }
}

export class ClinicSyncPendingError extends Error {
  constructor(public readonly clerkOrgId: string) {
    super(
      `Clerk organization "${clerkOrgId}" is active for this session but has no matching Clinic row yet — the organization.created webhook may not have reached /api/webhooks/clerk.`,
    );
    this.name = "ClinicSyncPendingError";
  }
}

/**
 * Resolves the signed-in Clerk session to a local Clinic row.
 *
 * `cache()` de-dupes this within a single server request/render pass —
 * every server component and server action in the request tree can call
 * this freely without hitting the database more than once.
 */
export const resolveCurrentClinic = cache(async () => {
  const { orgId } = await auth();

  if (!orgId) {
    // Distinct from "not synced yet": there is no active organization at
    // all for this Clerk session. The dashboard layout sends this case
    // to an org-selection/creation screen, not a "please wait" spinner.
    throw new NoActiveOrganizationError();
  }

  const clinic = await prisma.clinic.findUnique({ where: { clerkOrgId: orgId } });

  if (!clinic) {
    // A Clerk organization IS active, but hasn't synced to our database
    // yet. Expected for a brief window after `organization.created`
    // fires while the webhook is still in flight — but if it never
    // resolves, that's a real problem (webhook misconfigured, signing
    // secret mismatch, endpoint unreachable) and the caller needs the
    // orgId to report that specifically, not a generic "no org" state.
    throw new ClinicSyncPendingError(orgId);
  }

  return clinic;
});

/**
 * Runs `fn` inside a transaction with the Postgres session variable
 * `app.current_clinic_id` set for its duration. Row Level Security
 * policies (see prisma/rls-policies.sql) key off this variable, so even
 * a query that forgets a `where: { clinicId }` clause cannot cross a
 * tenant boundary — the database itself refuses the rows.
 *
 * This is defense-in-depth, not a replacement for scoping queries
 * explicitly. Always pass `clinicId` in `where` clauses too.
 */
export async function withTenant<T>(
  clinicId: string,
  fn: (tx: Prisma.TransactionClient) => Promise<T>,
): Promise<T> {
  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT set_config('app.current_clinic_id', ${clinicId}, true)`;
    return fn(tx);
  });
}

/**
 * Convenience wrapper for the common case: resolve the current clinic
 * from the Clerk session, then run `fn` scoped to it.
 */
export async function withCurrentTenant<T>(
  fn: (tx: Prisma.TransactionClient, clinicId: string) => Promise<T>,
): Promise<T> {
  const clinic = await resolveCurrentClinic();
  return withTenant(clinic.id, (tx) => fn(tx, clinic.id));
}

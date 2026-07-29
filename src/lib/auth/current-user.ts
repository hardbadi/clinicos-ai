import "server-only";

import { cache } from "react";
import { auth } from "@clerk/nextjs/server";

import { prisma } from "@/lib/db/prisma";
import { resolveCurrentClinic, ClinicSyncPendingError } from "@/lib/db/tenant";
import { hasPermission, type Permission } from "@/lib/auth/roles";

export class NotSignedInError extends Error {
  constructor() {
    super("No signed-in user for this request.");
    this.name = "NotSignedInError";
  }
}

/**
 * The signed-in user's local `User` row plus their clinic, resolved once
 * per request via React's `cache()`. Server Components and Server Actions
 * should call this instead of touching Clerk's `auth()` directly whenever
 * they need clinic-scoped identity (role, clinicId, db user id) rather
 * than just "is someone signed in".
 */
export const getCurrentUser = cache(async () => {
  const { userId } = await auth();
  if (!userId) {
    throw new NotSignedInError();
  }

  const clinic = await resolveCurrentClinic();

  const user = await prisma.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) {
    // The Clinic row exists (resolveCurrentClinic already succeeded), so
    // the organization itself is synced — this specific user's row just
    // hasn't landed yet, because organizationMembership.created is a
    // separate webhook event from organization.created and can arrive
    // a beat later. This is NOT "not signed in" (Clerk auth already
    // succeeded) — it's the same "still syncing" condition as a missing
    // Clinic row, just one event later in the chain, so it gets the same
    // error type.
    throw new ClinicSyncPendingError(clinic.clerkOrgId);
  }

  return { user, clinic };
});

export async function currentUserCan(permission: Permission): Promise<boolean> {
  const { user } = await getCurrentUser();
  return hasPermission(user.role, permission);
}

import { Role } from "@prisma/client";

/**
 * Clerk organization roles are configured per-instance in the Clerk
 * Dashboard (Organization Settings → Roles) as custom roles with keys
 * like "org:owner". This file is the single place that key format is
 * known — nothing else in the app should compare against "org:..."
 * strings directly.
 *
 * Required custom roles to create in the Clerk Dashboard before staff can
 * sign in (see README.md → "Clerk setup"):
 *   org:owner, org:doctor, org:receptionist, org:assistant
 *
 * Patients are not clinic organization members (see STAFF_ROLES in
 * roles.ts) — they're mapped separately when the Patient Portal ships in
 * Phase 7.
 */
const CLERK_ORG_ROLE_TO_ROLE: Record<string, Role> = {
  "org:owner": Role.OWNER,
  "org:doctor": Role.DOCTOR,
  "org:receptionist": Role.RECEPTIONIST,
  "org:assistant": Role.ASSISTANT,
};

export function mapClerkOrgRole(clerkRole: string): Role | null {
  return CLERK_ORG_ROLE_TO_ROLE[clerkRole] ?? null;
}

import type { Role } from "@prisma/client";

/**
 * Every permission the app checks for, in one place. Phase 2 only wires
 * up the shell-level checks (who sees which nav items, who can reach
 * /billing at all) — the fine-grained ones (canEditPatient, canIssueRefund)
 * are declared here now so later phases add behavior, not new plumbing.
 */
export const PERMISSIONS = {
  VIEW_PATIENTS: "view_patients",
  EDIT_PATIENTS: "edit_patients",
  VIEW_APPOINTMENTS: "view_appointments",
  MANAGE_APPOINTMENTS: "manage_appointments",
  VIEW_BILLING: "view_billing",
  MANAGE_BILLING: "manage_billing",
  VIEW_ANALYTICS: "view_analytics",
  MANAGE_CLINIC_SETTINGS: "manage_clinic_settings",
  MANAGE_STAFF: "manage_staff",
  VIEW_OWN_RECORDS: "view_own_records",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  OWNER: [
    PERMISSIONS.VIEW_PATIENTS,
    PERMISSIONS.EDIT_PATIENTS,
    PERMISSIONS.VIEW_APPOINTMENTS,
    PERMISSIONS.MANAGE_APPOINTMENTS,
    PERMISSIONS.VIEW_BILLING,
    PERMISSIONS.MANAGE_BILLING,
    PERMISSIONS.VIEW_ANALYTICS,
    PERMISSIONS.MANAGE_CLINIC_SETTINGS,
    PERMISSIONS.MANAGE_STAFF,
  ],
  DOCTOR: [
    PERMISSIONS.VIEW_PATIENTS,
    PERMISSIONS.EDIT_PATIENTS,
    PERMISSIONS.VIEW_APPOINTMENTS,
    PERMISSIONS.MANAGE_APPOINTMENTS,
    PERMISSIONS.VIEW_ANALYTICS,
  ],
  RECEPTIONIST: [
    PERMISSIONS.VIEW_PATIENTS,
    PERMISSIONS.EDIT_PATIENTS,
    PERMISSIONS.VIEW_APPOINTMENTS,
    PERMISSIONS.MANAGE_APPOINTMENTS,
    PERMISSIONS.VIEW_BILLING,
  ],
  ASSISTANT: [PERMISSIONS.VIEW_PATIENTS, PERMISSIONS.VIEW_APPOINTMENTS],
  PATIENT: [PERMISSIONS.VIEW_OWN_RECORDS],
} as const;

export function hasPermission(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}

export function hasAnyPermission(role: Role, permissions: Permission[]): boolean {
  return permissions.some((p) => hasPermission(role, p));
}

/** Display label for a role, kept out of components so it's defined once. */
export const ROLE_LABELS: Record<Role, string> = {
  OWNER: "Owner",
  DOCTOR: "Doctor",
  RECEPTIONIST: "Receptionist",
  ASSISTANT: "Assistant",
  PATIENT: "Patient",
};

/** Staff roles are members of the clinic organization in Clerk. Patients
 * authenticate but are not clinic org members — they use the portal
 * (Phase 7), scoped to their own patient record instead of a role inside
 * the clinic. */
export const STAFF_ROLES: readonly Role[] = ["OWNER", "DOCTOR", "RECEPTIONIST", "ASSISTANT"];

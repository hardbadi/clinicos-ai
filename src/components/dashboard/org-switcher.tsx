"use client";

import { OrganizationSwitcher } from "@clerk/nextjs";

/**
 * Clerk's <OrganizationSwitcher /> handles the actual hard parts here —
 * listing orgs the user belongs to, switching the active one, creating a
 * new clinic — correctly and securely. Hand-rolling this against our own
 * database would mean re-deriving session state Clerk already owns.
 * `hidePersonal` because every user in this app acts within a clinic;
 * there's no "personal workspace" concept.
 */
export function OrgSwitcher() {
  return (
    <OrganizationSwitcher
      hidePersonal
      afterSelectOrganizationUrl="/dashboard"
      afterCreateOrganizationUrl="/dashboard"
      appearance={{
        elements: {
          rootBox: "w-full",
          organizationSwitcherTrigger:
            "w-full justify-between rounded-md border border-border px-2.5 py-2 text-sm hover:bg-accent data-[state=open]:bg-accent",
          organizationPreviewMainIdentifier: "text-sm font-medium text-foreground",
          organizationSwitcherPopoverCard: "border border-border shadow-md",
        },
      }}
    />
  );
}

"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useOrganizationList, OrganizationList } from "@clerk/nextjs";
import { Loader2 } from "lucide-react";

/**
 * Renders when a signed-in user has no active Clerk organization for
 * this session. Three cases, per Phase 2 QA item 5:
 *
 *  - Zero memberships  → Clerk's <OrganizationList /> shows its built-in
 *    "create an organization" flow.
 *  - One membership    → automatically activated, no click required —
 *    this is the "if an organization already exists, automatically
 *    select it" case, for the common scenario of signing in again on a
 *    new device/session where Clerk hasn't carried over which org was
 *    last active.
 *  - Multiple memberships → <OrganizationList /> shows the picker so the
 *    user chooses which clinic to enter.
 *
 * After activation, `router.refresh()` re-runs the server-rendered
 * DashboardLayout so it picks up the newly active org from the refreshed
 * session — this component itself never renders dashboard content.
 *
 * Deliberately derives `shouldAutoActivate` from the hook's own state
 * each render rather than mirroring it into a separate `useState` — that
 * would mean calling setState synchronously inside the effect just to
 * drive a loading message, which is the exact anti-pattern
 * react-hooks/set-state-in-effect exists to catch. The ref below only
 * guards against calling setActive() twice; it isn't render state.
 */
export function OrganizationGate() {
  const router = useRouter();
  const { isLoaded, setActive, userMemberships } = useOrganizationList({
    userMemberships: { pageSize: 10 },
  });
  const activationStarted = React.useRef(false);

  const memberships = React.useMemo(() => userMemberships.data ?? [], [userMemberships.data]);
  const shouldAutoActivate = isLoaded && memberships.length === 1;

  React.useEffect(() => {
    if (!shouldAutoActivate || !setActive || activationStarted.current) return;
    activationStarted.current = true;
    void setActive({ organization: memberships[0].organization.id }).then(() => {
      router.refresh();
    });
  }, [shouldAutoActivate, setActive, memberships, router]);

  if (!isLoaded || shouldAutoActivate) {
    return (
      <div className="flex flex-col items-center gap-3 text-center">
        <Loader2 className="text-muted-foreground size-5 animate-spin" />
        <p className="text-muted-foreground text-sm">
          {shouldAutoActivate ? "Entering your clinic..." : "Loading your account..."}
        </p>
      </div>
    );
  }

  // Zero or multiple memberships — Clerk's own component covers both:
  // it shows "Create organization" when the list is empty, and a picker
  // (with its own "create new" option) when there's more than one.
  return (
    <OrganizationList
      hidePersonal
      afterCreateOrganizationUrl="/dashboard"
      afterSelectOrganizationUrl="/dashboard"
      appearance={{
        elements: {
          rootBox: "w-full max-w-sm",
          card: "shadow-md border border-border",
        },
      }}
    />
  );
}

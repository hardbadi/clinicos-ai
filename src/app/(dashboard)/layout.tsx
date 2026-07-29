import { Stethoscope } from "lucide-react";
import type { Role } from "@prisma/client";

import { Sidebar } from "@/components/dashboard/sidebar";
import { TopNav } from "@/components/dashboard/top-nav";
import { OrganizationGate } from "@/components/dashboard/organization-gate";
import { SyncPendingScreen } from "@/components/dashboard/sync-pending-screen";
import { getCurrentUser } from "@/lib/auth/current-user";
import { NoActiveOrganizationError, ClinicSyncPendingError } from "@/lib/db/tenant";

type DashboardShellState =
  | { status: "ready"; role: Role }
  | { status: "no-organization" }
  | { status: "sync-pending"; clerkOrgId: string };

/**
 * Resolves auth/tenant state without constructing any JSX — kept
 * separate from the component body on purpose, since mixing JSX
 * construction into a try/catch makes render-time errors easy to miss
 * (they're thrown asynchronously by React, not synchronously here).
 *
 * Only NoActiveOrganizationError and ClinicSyncPendingError are treated
 * as expected states with a dedicated UI. Anything else — including
 * NotSignedInError, which should be unreachable here because proxy.ts
 * already requires a session for every /dashboard route — is rethrown
 * and handled by error.tsx instead of being papered over with a
 * friendly "setting up your clinic" message. See Phase 2 QA item 9.
 */
async function resolveDashboardShellState(): Promise<DashboardShellState> {
  try {
    const { user } = await getCurrentUser();
    return { status: "ready", role: user.role };
  } catch (error) {
    if (error instanceof NoActiveOrganizationError) {
      return { status: "no-organization" };
    }
    if (error instanceof ClinicSyncPendingError) {
      return { status: "sync-pending", clerkOrgId: error.clerkOrgId };
    }
    throw error;
  }
}

function ShellCenter({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-muted/30 flex h-dvh items-center justify-center p-6">
      <div className="flex w-full max-w-md flex-col items-center gap-4">
        <div className="bg-primary/10 flex size-11 items-center justify-center rounded-full">
          <Stethoscope className="text-primary size-5" />
        </div>
        {children}
      </div>
    </div>
  );
}

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const state = await resolveDashboardShellState();

  if (state.status === "no-organization") {
    return (
      <ShellCenter>
        <div className="text-center">
          <h1 className="font-display text-foreground text-xl font-semibold">
            Choose or create your clinic
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            You&apos;re signed in — pick a clinic workspace to continue.
          </p>
        </div>
        <OrganizationGate />
      </ShellCenter>
    );
  }

  if (state.status === "sync-pending") {
    return (
      <ShellCenter>
        <SyncPendingScreen clerkOrgId={state.clerkOrgId} />
      </ShellCenter>
    );
  }

  return (
    <div className="flex h-dvh overflow-hidden">
      <Sidebar role={state.role} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopNav role={state.role} />
        <main className="flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}

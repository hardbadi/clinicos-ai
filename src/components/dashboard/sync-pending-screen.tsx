"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";

// Five retries, backing off from ~0.8s to 6s — about 15s of total
// waiting, which is generous for a webhook round trip and short enough
// that a genuinely broken webhook doesn't leave someone staring at a
// spinner indefinitely.
const POLL_DELAYS_MS = [800, 1500, 2500, 4000, 6000];

/**
 * Renders when a Clerk organization IS active for this session, but no
 * matching Clinic (or User) row exists in Postgres yet — see
 * ClinicSyncPendingError in src/lib/db/tenant.ts. Polls by re-running the
 * server-rendered DashboardLayout via router.refresh(); if the sync
 * still hasn't landed after all retries, shows the specific org ID and
 * the most likely cause instead of spinning forever. Per Phase 2 QA item
 * 9: do not hide the reason a lookup failed.
 */
export function SyncPendingScreen({ clerkOrgId }: { clerkOrgId: string }) {
  const router = useRouter();
  const [attempt, setAttempt] = React.useState(0);
  const gaveUp = attempt >= POLL_DELAYS_MS.length;

  React.useEffect(() => {
    if (gaveUp) return;
    const timer = setTimeout(() => {
      router.refresh();
      setAttempt((a) => a + 1);
    }, POLL_DELAYS_MS[attempt]);
    return () => clearTimeout(timer);
  }, [attempt, gaveUp, router]);

  if (gaveUp) {
    return (
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="bg-destructive/10 flex size-11 items-center justify-center rounded-full">
          <AlertTriangle className="text-destructive size-5" />
        </div>
        <div className="flex max-w-sm flex-col gap-1">
          <p className="text-foreground text-sm font-medium">Still setting up this clinic</p>
          <p className="text-muted-foreground text-sm text-pretty">
            Clerk organization <code className="text-xs">{clerkOrgId}</code> is active, but
            hasn&apos;t synced to the database after {POLL_DELAYS_MS.length} attempts. This usually
            means the Clerk webhook isn&apos;t reaching{" "}
            <code className="text-xs">/api/webhooks/clerk</code> — check Clerk Dashboard → Webhooks
            → your endpoint → recent deliveries for the actual failure reason.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setAttempt(0);
            router.refresh();
          }}
        >
          Try again
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <Loader2 className="text-muted-foreground size-5 animate-spin" />
      <p className="text-muted-foreground text-sm">Syncing your clinic...</p>
    </div>
  );
}

"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[dashboard]", error);
  }, [error]);

  return (
    <div className="border-destructive/30 flex flex-1 flex-col items-center justify-center gap-3 rounded-lg border border-dashed px-6 py-16 text-center">
      <div className="bg-destructive/10 flex size-11 items-center justify-center rounded-full">
        <AlertTriangle className="text-destructive size-5" />
      </div>
      <div className="flex max-w-sm flex-col gap-1">
        <p className="text-foreground text-sm font-medium">
          Something went wrong loading this page
        </p>
        <p className="text-muted-foreground text-sm">
          {error.digest
            ? `Reference: ${error.digest} — try again, and if it keeps happening, let us know.`
            : "Try again, and if it keeps happening, let us know."}
        </p>
      </div>
      <Button variant="outline" size="sm" onClick={reset}>
        Try again
      </Button>
    </div>
  );
}

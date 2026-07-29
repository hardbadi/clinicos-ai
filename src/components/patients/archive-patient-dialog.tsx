"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { Patient } from "@prisma/client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { archivePatient } from "@/modules/patients/actions";

export function ArchivePatientDialog({
  patient,
  open,
  onOpenChange,
  onArchived,
  redirectAfterArchive = false,
}: {
  patient: Patient | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called after a successful archive — list views remove the row locally, profile views redirect. */
  onArchived?: () => void;
  /** Profile pages navigate back to the list after archiving; list pages just refresh in place. */
  redirectAfterArchive?: boolean;
}) {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);

  async function handleConfirm() {
    if (!patient) return;
    setPending(true);
    const result = await archivePatient(patient.id);
    setPending(false);

    if (!result.success) {
      toast.error(result.error);
      return;
    }

    toast.success(`${patient.firstName} ${patient.lastName} archived`);
    onOpenChange(false);
    onArchived?.();
    if (redirectAfterArchive) {
      router.push("/dashboard/patients");
    }
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Archive patient?</DialogTitle>
          <DialogDescription>
            {patient && (
              <>
                <strong className="text-foreground">
                  {patient.firstName} {patient.lastName}
                </strong>{" "}
                will be hidden from the patient list and search. Their records aren&apos;t deleted —
                an Owner can restore them from the database if needed, and nothing in their history
                is lost.
              </>
            )}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={pending}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleConfirm} disabled={pending}>
            {pending ? "Archiving..." : "Archive patient"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

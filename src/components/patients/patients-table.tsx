"use client";

import * as React from "react";
import Link from "next/link";
import { Users, Plus } from "lucide-react";
import type { Patient } from "@prisma/client";

import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/shared/data-table";
import { getPatientColumns } from "@/components/patients/patient-columns";
import { ArchivePatientDialog } from "@/components/patients/archive-patient-dialog";

export function PatientsTable({
  patients,
  canEdit,
  searchActive,
}: {
  patients: Patient[];
  canEdit: boolean;
  searchActive: boolean;
}) {
  const [archiveTarget, setArchiveTarget] = React.useState<Patient | null>(null);

  const columns = React.useMemo(
    () => getPatientColumns(canEdit ? (patient) => setArchiveTarget(patient) : undefined),
    [canEdit],
  );

  return (
    <>
      <DataTable
        columns={columns}
        data={patients}
        pageSize={20}
        emptyState={{
          icon: Users,
          title: searchActive ? "No patients match your search" : "No patients yet",
          description: searchActive
            ? "Try a different name, phone number, or email."
            : "Add your first patient to start building their record.",
          action: canEdit && !searchActive && (
            <Button asChild size="sm">
              <Link href="/dashboard/patients/new">
                <Plus className="size-4" />
                New patient
              </Link>
            </Button>
          ),
        }}
      />
      <ArchivePatientDialog
        patient={archiveTarget}
        open={!!archiveTarget}
        onOpenChange={(open) => !open && setArchiveTarget(null)}
      />
    </>
  );
}

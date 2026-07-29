import Link from "next/link";
import { Plus } from "lucide-react";
import { Suspense } from "react";

import { Button } from "@/components/ui/button";
import { PatientSearchBar } from "@/components/patients/patient-search-bar";
import { PatientsTable } from "@/components/patients/patients-table";
import { listPatients } from "@/modules/patients/queries";
import { getCurrentUser } from "@/lib/auth/current-user";
import { hasPermission, PERMISSIONS } from "@/lib/auth/roles";

export const metadata = { title: "Patients" };

export default async function PatientsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const [patients, { user }] = await Promise.all([listPatients(q), getCurrentUser()]);
  const canEdit = hasPermission(user.role, PERMISSIONS.EDIT_PATIENTS);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-foreground text-2xl font-semibold">Patients</h1>
          <p className="text-muted-foreground text-sm">
            {patients.length} active patient{patients.length === 1 ? "" : "s"}
          </p>
        </div>
        {canEdit && (
          <Button asChild>
            <Link href="/dashboard/patients/new">
              <Plus className="size-4" />
              New patient
            </Link>
          </Button>
        )}
      </div>

      <Suspense
        fallback={<div className="bg-muted h-9 w-full max-w-sm animate-pulse rounded-md" />}
      >
        <PatientSearchBar />
      </Suspense>

      <PatientsTable patients={patients} canEdit={canEdit} searchActive={!!q} />
    </div>
  );
}

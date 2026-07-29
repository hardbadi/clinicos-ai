import { notFound, redirect } from "next/navigation";

import { PatientForm } from "@/components/patients/patient-form";
import { getPatientById } from "@/modules/patients/queries";
import { getCurrentUser } from "@/lib/auth/current-user";
import { hasPermission, PERMISSIONS } from "@/lib/auth/roles";

export const metadata = { title: "Edit patient" };

export default async function EditPatientPage({
  params,
}: {
  params: Promise<{ patientId: string }>;
}) {
  const { patientId } = await params;
  const [patient, { user }] = await Promise.all([getPatientById(patientId), getCurrentUser()]);

  if (!patient) {
    notFound();
  }
  if (!hasPermission(user.role, PERMISSIONS.EDIT_PATIENTS)) {
    redirect(`/dashboard/patients/${patientId}`);
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="font-display text-foreground text-2xl font-semibold">
          Edit {patient.firstName} {patient.lastName}
        </h1>
      </div>
      <PatientForm patient={patient} />
    </div>
  );
}

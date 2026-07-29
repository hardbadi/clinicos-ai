import { redirect } from "next/navigation";

import { PatientForm } from "@/components/patients/patient-form";
import { getCurrentUser } from "@/lib/auth/current-user";
import { hasPermission, PERMISSIONS } from "@/lib/auth/roles";

export const metadata = { title: "New patient" };

export default async function NewPatientPage() {
  const { user } = await getCurrentUser();
  if (!hasPermission(user.role, PERMISSIONS.EDIT_PATIENTS)) {
    redirect("/dashboard/patients");
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="font-display text-foreground text-2xl font-semibold">New patient</h1>
        <p className="text-muted-foreground text-sm">Add a new patient record to your clinic.</p>
      </div>
      <PatientForm />
    </div>
  );
}

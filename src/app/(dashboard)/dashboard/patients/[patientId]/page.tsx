import { notFound } from "next/navigation";

import { PatientProfileHeader } from "@/components/patients/patient-profile-header";
import { PatientDetailTabs } from "@/components/patients/patient-detail-tabs";
import {
  getPatientById,
  getPatientMedicalRecords,
  getPatientDocuments,
  getPatientTimeline,
} from "@/modules/patients/queries";
import { getCurrentUser } from "@/lib/auth/current-user";
import { hasPermission, PERMISSIONS } from "@/lib/auth/roles";

export default async function PatientDetailPage({
  params,
}: {
  params: Promise<{ patientId: string }>;
}) {
  const { patientId } = await params;

  const [patient, medicalRecords, documents, timeline, { user }] = await Promise.all([
    getPatientById(patientId),
    getPatientMedicalRecords(patientId),
    getPatientDocuments(patientId),
    getPatientTimeline(patientId),
    getCurrentUser(),
  ]);

  // getPatientById is already tenant-scoped (withCurrentTenant filters
  // by clinicId) — a patient ID from another clinic simply won't be
  // found, not "found but denied". Same response either way, on purpose:
  // this endpoint should never confirm whether a given ID exists in a
  // clinic the requester isn't part of.
  if (!patient) {
    notFound();
  }

  const canEdit = hasPermission(user.role, PERMISSIONS.EDIT_PATIENTS);

  return (
    <div className="flex flex-col gap-6">
      <PatientProfileHeader patient={patient} canEdit={canEdit} />
      <PatientDetailTabs
        patient={patient}
        timeline={timeline}
        medicalRecords={medicalRecords}
        documents={documents}
        canEdit={canEdit}
      />
    </div>
  );
}

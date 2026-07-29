import "server-only";

import { withCurrentTenant } from "@/lib/db/tenant";

// Client-side sort/paginate on the result of a server-side search query
// (see DataTable in Phase 2) is the right tradeoff for the target
// market — the landing page's own pitch is clinics with one to five
// doctors, realistically dozens to low hundreds of patients, not a
// dataset that needs cursor-based server pagination. This cap is the
// honest boundary of that assumption: a clinic that actually hits it
// needs a real paginated query here instead, not a silently truncated
// list.
const MAX_PATIENTS_PER_SEARCH = 500;

export async function listPatients(search?: string) {
  return withCurrentTenant((tx, clinicId) =>
    tx.patient.findMany({
      where: {
        clinicId,
        archivedAt: null,
        ...(search
          ? {
              OR: [
                { firstName: { contains: search, mode: "insensitive" } },
                { lastName: { contains: search, mode: "insensitive" } },
                { phone: { contains: search, mode: "insensitive" } },
                { email: { contains: search, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: "desc" },
      take: MAX_PATIENTS_PER_SEARCH,
    }),
  );
}

export async function countActivePatients(): Promise<number> {
  return withCurrentTenant((tx, clinicId) =>
    tx.patient.count({ where: { clinicId, archivedAt: null } }),
  );
}

export async function getPatientById(patientId: string) {
  return withCurrentTenant((tx, clinicId) =>
    tx.patient.findFirst({
      where: { id: patientId, clinicId },
    }),
  );
}

export async function getPatientMedicalRecords(patientId: string) {
  return withCurrentTenant((tx, clinicId) =>
    tx.medicalRecord.findMany({
      where: { patientId, patient: { clinicId } },
      orderBy: { createdAt: "desc" },
    }),
  );
}

export async function getPatientDocuments(patientId: string) {
  return withCurrentTenant((tx, clinicId) =>
    tx.document.findMany({
      where: { patientId, clinicId },
      orderBy: { createdAt: "desc" },
    }),
  );
}

export interface TimelineEntry {
  id: string;
  type: "appointment" | "medical_record" | "document";
  date: Date;
  title: string;
  description?: string;
}

/**
 * Merges every dated thing attached to a patient into one chronological
 * feed. Appointments will mostly render empty until Phase 4 ships
 * appointment booking — the query is written against the real relation
 * now so it "lights up" automatically then, rather than needing to be
 * revisited.
 */
export async function getPatientTimeline(patientId: string): Promise<TimelineEntry[]> {
  const [appointments, medicalRecords, documents] = await withCurrentTenant(
    async (tx, clinicId) => {
      return Promise.all([
        tx.appointment.findMany({
          where: { patientId, clinicId },
          include: { doctor: { include: { user: true } } },
          orderBy: { startTime: "desc" },
        }),
        tx.medicalRecord.findMany({
          where: { patientId, patient: { clinicId } },
          orderBy: { createdAt: "desc" },
        }),
        tx.document.findMany({
          where: { patientId, clinicId },
          orderBy: { createdAt: "desc" },
        }),
      ]);
    },
  );

  const entries: TimelineEntry[] = [
    ...appointments.map((appt) => ({
      id: appt.id,
      type: "appointment" as const,
      date: appt.startTime,
      title: `Appointment with Dr. ${appt.doctor.user.lastName}`,
      description: appt.reason ?? appt.status,
    })),
    ...medicalRecords.map((record) => ({
      id: record.id,
      type: "medical_record" as const,
      date: record.createdAt,
      title: record.title,
      description: record.recordType,
    })),
    ...documents.map((doc) => ({
      id: doc.id,
      type: "document" as const,
      date: doc.createdAt,
      title: doc.fileName,
      description: doc.fileType,
    })),
  ];

  return entries.sort((a, b) => b.date.getTime() - a.date.getTime());
}

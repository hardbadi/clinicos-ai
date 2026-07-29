"use server";

import { revalidatePath } from "next/cache";
import { UTApi } from "uploadthing/server";

import { withCurrentTenant } from "@/lib/db/tenant";
import { getCurrentUser } from "@/lib/auth/current-user";
import { hasPermission, PERMISSIONS } from "@/lib/auth/roles";
import { logAudit } from "@/lib/audit";
import {
  patientFormSchema,
  medicalRecordFormSchema,
  type PatientFormInput,
  type MedicalRecordFormValues,
} from "@/modules/patients/schema";

export type ActionResult<T = undefined> =
  { success: true; data: T } | { success: false; error: string };

export async function createPatient(
  input: PatientFormInput,
): Promise<ActionResult<{ id: string }>> {
  const { user } = await getCurrentUser();
  if (!hasPermission(user.role, PERMISSIONS.EDIT_PATIENTS)) {
    return { success: false, error: "You don't have permission to add patients." };
  }

  const parsed = patientFormSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid patient details." };
  }

  const patient = await withCurrentTenant(async (tx, clinicId) => {
    const created = await tx.patient.create({
      data: { ...parsed.data, clinicId },
    });
    await logAudit(tx, {
      clinicId,
      userId: user.id,
      action: "patient.created",
      entityType: "Patient",
      entityId: created.id,
      metadata: { firstName: created.firstName, lastName: created.lastName },
    });
    return created;
  });

  revalidatePath("/dashboard/patients");
  return { success: true, data: { id: patient.id } };
}

export async function updatePatient(
  patientId: string,
  input: PatientFormInput,
): Promise<ActionResult> {
  const { user } = await getCurrentUser();
  if (!hasPermission(user.role, PERMISSIONS.EDIT_PATIENTS)) {
    return { success: false, error: "You don't have permission to edit patients." };
  }

  const parsed = patientFormSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid patient details." };
  }

  await withCurrentTenant(async (tx, clinicId) => {
    // findFirst scoped to clinicId, not a bare update-by-id, so a
    // patient ID from another clinic can never be targeted even if
    // someone tampers with the form's hidden field.
    const existing = await tx.patient.findFirst({ where: { id: patientId, clinicId } });
    if (!existing) {
      throw new Error("Patient not found in this clinic.");
    }

    await tx.patient.update({ where: { id: patientId }, data: parsed.data });
    await logAudit(tx, {
      clinicId,
      userId: user.id,
      action: "patient.updated",
      entityType: "Patient",
      entityId: patientId,
      metadata: { firstName: parsed.data.firstName, lastName: parsed.data.lastName },
    });
  });

  revalidatePath("/dashboard/patients");
  revalidatePath(`/dashboard/patients/${patientId}`);
  return { success: true, data: undefined };
}

export async function archivePatient(patientId: string): Promise<ActionResult> {
  const { user } = await getCurrentUser();
  // Archiving is deliberately gated on the same permission as editing,
  // not a separate "delete" permission — see roles.ts. Only Owner,
  // Doctor, and Receptionist can edit patients at all; Assistant is
  // view-only for this entity.
  if (!hasPermission(user.role, PERMISSIONS.EDIT_PATIENTS)) {
    return { success: false, error: "You don't have permission to archive patients." };
  }

  await withCurrentTenant(async (tx, clinicId) => {
    const existing = await tx.patient.findFirst({ where: { id: patientId, clinicId } });
    if (!existing) {
      throw new Error("Patient not found in this clinic.");
    }

    await tx.patient.update({ where: { id: patientId }, data: { archivedAt: new Date() } });
    await logAudit(tx, {
      clinicId,
      userId: user.id,
      action: "patient.archived",
      entityType: "Patient",
      entityId: patientId,
    });
  });

  revalidatePath("/dashboard/patients");
  return { success: true, data: undefined };
}

export async function addMedicalRecord(
  patientId: string,
  input: MedicalRecordFormValues,
): Promise<ActionResult<{ id: string }>> {
  const { user } = await getCurrentUser();
  if (!hasPermission(user.role, PERMISSIONS.EDIT_PATIENTS)) {
    return { success: false, error: "You don't have permission to add medical records." };
  }

  const parsed = medicalRecordFormSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid record." };
  }

  const record = await withCurrentTenant(async (tx, clinicId) => {
    const patient = await tx.patient.findFirst({ where: { id: patientId, clinicId } });
    if (!patient) {
      throw new Error("Patient not found in this clinic.");
    }

    const created = await tx.medicalRecord.create({
      data: { patientId, ...parsed.data },
    });
    await logAudit(tx, {
      clinicId,
      userId: user.id,
      action: "medical_record.created",
      entityType: "MedicalRecord",
      entityId: created.id,
      metadata: { patientId, recordType: created.recordType, title: created.title },
    });
    return created;
  });

  revalidatePath(`/dashboard/patients/${patientId}`);
  return { success: true, data: { id: record.id } };
}

export async function deleteMedicalRecord(
  patientId: string,
  recordId: string,
): Promise<ActionResult> {
  const { user } = await getCurrentUser();
  if (!hasPermission(user.role, PERMISSIONS.EDIT_PATIENTS)) {
    return { success: false, error: "You don't have permission to delete medical records." };
  }

  await withCurrentTenant(async (tx, clinicId) => {
    const record = await tx.medicalRecord.findFirst({
      where: { id: recordId, patientId, patient: { clinicId } },
    });
    if (!record) {
      throw new Error("Record not found in this clinic.");
    }

    await tx.medicalRecord.delete({ where: { id: recordId } });
    // The row is gone, but what it contained and who removed it stays
    // in the audit trail — deleting the working copy doesn't mean
    // deleting the fact that it existed.
    await logAudit(tx, {
      clinicId,
      userId: user.id,
      action: "medical_record.deleted",
      entityType: "MedicalRecord",
      entityId: recordId,
      metadata: { patientId, title: record.title, recordType: record.recordType },
    });
  });

  revalidatePath(`/dashboard/patients/${patientId}`);
  return { success: true, data: undefined };
}

export async function deletePatientDocument(
  patientId: string,
  documentId: string,
): Promise<ActionResult> {
  const { user } = await getCurrentUser();
  if (!hasPermission(user.role, PERMISSIONS.EDIT_PATIENTS)) {
    return { success: false, error: "You don't have permission to delete documents." };
  }

  const fileKey = await withCurrentTenant(async (tx, clinicId) => {
    const document = await tx.document.findFirst({
      where: { id: documentId, patientId, clinicId },
    });
    if (!document) {
      throw new Error("Document not found in this clinic.");
    }

    await tx.document.delete({ where: { id: documentId } });
    await logAudit(tx, {
      clinicId,
      userId: user.id,
      action: "document.deleted",
      entityType: "Document",
      entityId: documentId,
      metadata: { patientId, fileName: document.fileName },
    });
    return document.fileKey;
  });

  // Delete the underlying file too — otherwise it's paid-for storage
  // with nothing pointing at it. Best-effort: the DB row (the part that
  // actually gates access to patient data) is already gone regardless
  // of whether this succeeds, so a transient UploadThing API failure
  // here is logged, not thrown back at the user as a failed deletion.
  try {
    const utapi = new UTApi();
    await utapi.deleteFiles(fileKey);
  } catch (error) {
    console.error(`[patients] failed to delete UploadThing file ${fileKey}`, error);
  }

  revalidatePath(`/dashboard/patients/${patientId}`);
  return { success: true, data: undefined };
}

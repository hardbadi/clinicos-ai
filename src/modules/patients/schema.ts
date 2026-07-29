import { z } from "zod";

const emptyToUndefined = (val: unknown) => (val === "" ? undefined : val);

const optionalTrimmedString = (max: number) =>
  z.preprocess(emptyToUndefined, z.string().trim().max(max).optional());

export const patientFormSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required").max(100),
  lastName: z.string().trim().min(1, "Last name is required").max(100),
  dob: z.preprocess(emptyToUndefined, z.coerce.date().optional()),
  gender: optionalTrimmedString(50),
  phone: optionalTrimmedString(30),
  email: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .trim()
      .max(255)
      .refine((val) => /\S+@\S+\.\S+/.test(val), "Enter a valid email address")
      .optional(),
  ),
  address: optionalTrimmedString(500),
  emergencyContactName: optionalTrimmedString(200),
  emergencyContactPhone: optionalTrimmedString(30),
  allergies: z.array(z.string().trim().min(1).max(100)).default([]),
  insuranceProvider: optionalTrimmedString(200),
  insuranceNumber: optionalTrimmedString(100),
  notes: optionalTrimmedString(5000),
});

export type PatientFormValues = z.infer<typeof patientFormSchema>;

/**
 * The shape react-hook-form actually holds and submits — every field is
 * a plain string (what HTML inputs produce), before zod's
 * z.coerce.date() and preprocess() steps run. `PatientFormValues` above
 * is the *output* of parsing this; actions should accept this input
 * type and call patientFormSchema.safeParse() themselves, not declare
 * their parameter as the already-coerced shape they never actually
 * receive.
 *
 * Deliberately NOT derived via `z.input<typeof patientFormSchema>`:
 * every field here goes through `z.preprocess`, whose input type is
 * `unknown` by definition (it has to accept anything before
 * transforming) — so the derived type would type every field as
 * `unknown` instead of `string`, which breaks every controlled input's
 * `value` prop. An explicit interface is the correct tool here, not a
 * shortcut.
 */
export interface PatientFormInput {
  firstName: string;
  lastName: string;
  dob: string;
  gender: string;
  phone: string;
  email: string;
  address: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  allergies: string[];
  insuranceProvider: string;
  insuranceNumber: string;
  notes: string;
}

export const medicalRecordFormSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200),
  recordType: z.enum(["note", "lab_result", "prescription", "imaging"]),
  content: z.string().trim().min(1, "Content is required").max(10000),
});

export type MedicalRecordFormValues = z.infer<typeof medicalRecordFormSchema>;

export const MEDICAL_RECORD_TYPE_LABELS: Record<MedicalRecordFormValues["recordType"], string> = {
  note: "Note",
  lab_result: "Lab result",
  prescription: "Prescription",
  imaging: "Imaging",
};

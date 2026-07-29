"use client";

import type { Patient, MedicalRecord, Document } from "@prisma/client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { PatientTimeline } from "@/components/patients/patient-timeline";
import { PatientMedicalRecords } from "@/components/patients/patient-medical-records";
import { PatientDocuments } from "@/components/patients/patient-documents";
import type { TimelineEntry } from "@/modules/patients/queries";

function Field({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <p className="text-muted-foreground text-xs">{label}</p>
      <p className="text-foreground text-sm">{value || "—"}</p>
    </div>
  );
}

export function PatientDetailTabs({
  patient,
  timeline,
  medicalRecords,
  documents,
  canEdit,
}: {
  patient: Patient;
  timeline: TimelineEntry[];
  medicalRecords: MedicalRecord[];
  documents: Document[];
  canEdit: boolean;
}) {
  return (
    <Tabs defaultValue="overview">
      <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="timeline">Timeline</TabsTrigger>
        <TabsTrigger value="records">Medical records</TabsTrigger>
        <TabsTrigger value="documents">Documents</TabsTrigger>
      </TabsList>

      <TabsContent value="overview" className="mt-4">
        <Card>
          <CardContent className="grid grid-cols-1 gap-4 pt-6 sm:grid-cols-2">
            <Field label="Emergency contact" value={patient.emergencyContactName} />
            <Field label="Emergency contact phone" value={patient.emergencyContactPhone} />
            <Field label="Insurance provider" value={patient.insuranceProvider} />
            <Field label="Insurance number" value={patient.insuranceNumber} />
            <div className="sm:col-span-2">
              <Field label="Notes" value={patient.notes} />
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="timeline" className="mt-4">
        <PatientTimeline entries={timeline} />
      </TabsContent>

      <TabsContent value="records" className="mt-4">
        <PatientMedicalRecords patientId={patient.id} records={medicalRecords} canEdit={canEdit} />
      </TabsContent>

      <TabsContent value="documents" className="mt-4">
        <PatientDocuments patientId={patient.id} documents={documents} canEdit={canEdit} />
      </TabsContent>
    </Tabs>
  );
}

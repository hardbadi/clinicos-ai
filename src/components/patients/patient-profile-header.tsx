"use client";

import * as React from "react";
import Link from "next/link";
import { Pencil, Archive, Phone, Mail, MapPin } from "lucide-react";
import type { Patient } from "@prisma/client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ArchivePatientDialog } from "@/components/patients/archive-patient-dialog";

function initials(firstName: string, lastName: string) {
  return `${firstName[0] ?? ""}${lastName[0] ?? ""}`.toUpperCase();
}

function formatDob(dob: Date | null): string | null {
  if (!dob) return null;
  const age = Math.floor((Date.now() - dob.getTime()) / (365.25 * 24 * 60 * 60 * 1000));
  return `${new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(dob)} (${age} yrs)`;
}

export function PatientProfileHeader({ patient, canEdit }: { patient: Patient; canEdit: boolean }) {
  const [archiving, setArchiving] = React.useState(false);
  const dob = formatDob(patient.dob);

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex items-start gap-4">
        <Avatar className="size-14">
          <AvatarFallback className="text-base">
            {initials(patient.firstName, patient.lastName)}
          </AvatarFallback>
        </Avatar>
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-foreground text-2xl font-semibold">
            {patient.firstName} {patient.lastName}
          </h1>
          {dob && <p className="text-muted-foreground text-sm">{dob}</p>}
          <div className="text-muted-foreground mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {patient.phone && (
              <span className="flex items-center gap-1.5">
                <Phone className="size-3.5" /> {patient.phone}
              </span>
            )}
            {patient.email && (
              <span className="flex items-center gap-1.5">
                <Mail className="size-3.5" /> {patient.email}
              </span>
            )}
            {patient.address && (
              <span className="flex items-center gap-1.5">
                <MapPin className="size-3.5" /> {patient.address}
              </span>
            )}
          </div>
        </div>
      </div>

      {canEdit && (
        <div className="flex shrink-0 gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href={`/dashboard/patients/${patient.id}/edit`}>
              <Pencil className="size-4" />
              Edit
            </Link>
          </Button>
          <Button variant="outline" size="sm" onClick={() => setArchiving(true)}>
            <Archive className="size-4" />
            Archive
          </Button>
          <ArchivePatientDialog
            patient={archiving ? patient : null}
            open={archiving}
            onOpenChange={setArchiving}
            redirectAfterArchive
          />
        </div>
      )}
    </div>
  );
}

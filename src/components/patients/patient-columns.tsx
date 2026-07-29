"use client";

import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import type { Patient } from "@prisma/client";
import { MoreHorizontal, Archive, Pencil, Eye } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function formatDate(date: Date | string | null): string {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function initials(firstName: string, lastName: string): string {
  return `${firstName[0] ?? ""}${lastName[0] ?? ""}`.toUpperCase();
}

export function getPatientColumns(onArchive?: (patient: Patient) => void): ColumnDef<Patient>[] {
  return [
    {
      accessorKey: "lastName",
      header: "Patient",
      cell: ({ row }) => {
        const patient = row.original;
        return (
          <Link
            href={`/dashboard/patients/${patient.id}`}
            className="flex items-center gap-2.5 hover:underline"
          >
            <span className="bg-muted text-muted-foreground flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-medium">
              {initials(patient.firstName, patient.lastName)}
            </span>
            <span className="text-foreground font-medium">
              {patient.firstName} {patient.lastName}
            </span>
          </Link>
        );
      },
    },
    {
      accessorKey: "phone",
      header: "Phone",
      cell: ({ row }) => row.original.phone || "—",
    },
    {
      accessorKey: "email",
      header: "Email",
      cell: ({ row }) => row.original.email || "—",
    },
    {
      id: "allergies",
      header: "Allergies",
      cell: ({ row }) => {
        const allergies = row.original.allergies;
        if (allergies.length === 0)
          return <span className="text-muted-foreground">None noted</span>;
        return (
          <div className="flex flex-wrap gap-1">
            {allergies.slice(0, 2).map((a) => (
              <Badge key={a} variant="warning">
                {a}
              </Badge>
            ))}
            {allergies.length > 2 && <Badge variant="outline">+{allergies.length - 2}</Badge>}
          </div>
        );
      },
    },
    {
      accessorKey: "createdAt",
      header: "Added",
      cell: ({ row }) => formatDate(row.original.createdAt),
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => {
        const patient = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="size-8">
                <MoreHorizontal className="size-4" />
                <span className="sr-only">Open actions</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link href={`/dashboard/patients/${patient.id}`}>
                  <Eye className="size-4" />
                  View profile
                </Link>
              </DropdownMenuItem>
              {onArchive && (
                <>
                  <DropdownMenuItem asChild>
                    <Link href={`/dashboard/patients/${patient.id}/edit`}>
                      <Pencil className="size-4" />
                      Edit
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem variant="destructive" onClick={() => onArchive(patient)}>
                    <Archive className="size-4" />
                    Archive
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];
}

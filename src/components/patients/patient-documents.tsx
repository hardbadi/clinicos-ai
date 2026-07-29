"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Paperclip, Trash2, Download } from "lucide-react";
import type { Document } from "@prisma/client";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { UploadButton } from "@/lib/uploadthing";
import { deletePatientDocument } from "@/modules/patients/actions";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function PatientDocuments({
  patientId,
  documents,
  canEdit,
}: {
  patientId: string;
  documents: Document[];
  canEdit: boolean;
}) {
  const router = useRouter();
  const [deletingId, setDeletingId] = React.useState<string | null>(null);

  async function handleDelete(documentId: string) {
    setDeletingId(documentId);
    const result = await deletePatientDocument(patientId, documentId);
    setDeletingId(null);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    toast.success("Document deleted");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-4">
      {canEdit && (
        <div className="border-border flex items-center justify-between rounded-lg border border-dashed p-4">
          <div>
            <p className="text-foreground text-sm font-medium">Upload a document</p>
            <p className="text-muted-foreground text-xs">
              Insurance cards, ID, lab reports, imaging — images or PDFs, up to 16MB.
            </p>
          </div>
          <UploadButton
            endpoint="patientDocument"
            input={{ patientId }}
            onClientUploadComplete={() => {
              toast.success("Document uploaded");
              router.refresh();
            }}
            onUploadError={(error) => {
              toast.error(`Upload failed: ${error.message}`);
            }}
          />
        </div>
      )}

      {documents.length === 0 ? (
        <EmptyState
          icon={Paperclip}
          title="No documents yet"
          description="Files uploaded for this patient — insurance cards, IDs, lab reports — will appear here."
        />
      ) : (
        <div className="flex flex-col gap-2">
          {documents.map((doc) => (
            <div
              key={doc.id}
              className="border-border flex items-center justify-between rounded-lg border p-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="bg-muted flex size-9 shrink-0 items-center justify-center rounded-md">
                  <Paperclip className="text-muted-foreground size-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-foreground truncate text-sm font-medium">{doc.fileName}</p>
                  <p className="text-muted-foreground text-xs">{formatBytes(doc.sizeBytes)}</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Button variant="ghost" size="icon" asChild aria-label="Download">
                  <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer">
                    <Download className="size-4" />
                  </a>
                </Button>
                {canEdit && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-muted-foreground hover:text-destructive"
                    onClick={() => handleDelete(doc.id)}
                    disabled={deletingId === doc.id}
                    aria-label="Delete document"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { z } from "zod";

import { getCurrentUser } from "@/lib/auth/current-user";
import { hasPermission, PERMISSIONS } from "@/lib/auth/roles";
import { withTenant } from "@/lib/db/tenant";
import { prisma } from "@/lib/db/prisma";
import { logAudit } from "@/lib/audit";

const f = createUploadthing();

export const ourFileRouter = {
  patientDocument: f({
    image: { maxFileSize: "8MB", maxFileCount: 1 },
    pdf: { maxFileSize: "16MB", maxFileCount: 1 },
  })
    // Client sends which patient this document belongs to — validated
    // here (not trusted as-is) against the signed-in user's own clinic
    // in .middleware() below, before any upload is accepted.
    .input(z.object({ patientId: z.string().uuid() }))
    .middleware(async ({ input }) => {
      const { user, clinic } = await getCurrentUser().catch(() => {
        throw new UploadThingError("You must be signed in to upload documents.");
      });

      if (!hasPermission(user.role, PERMISSIONS.EDIT_PATIENTS)) {
        throw new UploadThingError("You don't have permission to upload documents.");
      }

      const patient = await prisma.patient.findFirst({
        where: { id: input.patientId, clinicId: clinic.id },
      });
      if (!patient) {
        // Deliberately the same generic denial whether the patient
        // doesn't exist or belongs to another clinic — this endpoint
        // should never confirm or deny the existence of a record in a
        // clinic the requester isn't scoped to.
        throw new UploadThingError("Patient not found in this clinic.");
      }

      return { clinicId: clinic.id, userId: user.id, patientId: patient.id };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      await withTenant(metadata.clinicId, async (tx) => {
        const document = await tx.document.create({
          data: {
            clinicId: metadata.clinicId,
            patientId: metadata.patientId,
            uploadedById: metadata.userId,
            fileName: file.name,
            fileUrl: file.ufsUrl,
            fileKey: file.key,
            fileType: file.type,
            sizeBytes: file.size,
          },
        });
        await logAudit(tx, {
          clinicId: metadata.clinicId,
          userId: metadata.userId,
          action: "document.uploaded",
          entityType: "Document",
          entityId: document.id,
          metadata: { patientId: metadata.patientId, fileName: file.name },
        });
      });

      return { uploaded: true };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;

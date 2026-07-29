import "server-only";

import type { Prisma } from "@prisma/client";

/**
 * Writes one AuditLog row. Takes a transaction client so it always runs
 * inside the same withTenant() transaction as the mutation it's
 * recording — an audit entry that failed to commit alongside the change
 * it describes would be worse than not having one.
 *
 * This is the only place `prisma.auditLog.create` should be called from
 * — every mutation in every module logs through here, so "what actions
 * exist" and "what shape does an audit entry have" both live in one
 * place instead of being reinvented per feature.
 */
export async function logAudit(
  tx: Prisma.TransactionClient,
  params: {
    clinicId: string;
    userId: string | null;
    action: string;
    entityType: string;
    entityId: string;
    metadata?: Record<string, unknown>;
  },
): Promise<void> {
  await tx.auditLog.create({
    data: {
      clinicId: params.clinicId,
      userId: params.userId,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId,
      metadata: params.metadata,
    },
  });
}

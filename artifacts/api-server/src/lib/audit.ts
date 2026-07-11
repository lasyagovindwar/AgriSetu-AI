import { db, auditLogsTable } from "@workspace/db";

export async function recordAudit(params: {
  userId?: number | null;
  action: string;
  entityType: string;
  entityId?: number | null;
  details?: string;
}): Promise<void> {
  await db.insert(auditLogsTable).values({
    userId: params.userId ?? null,
    action: params.action,
    entityType: params.entityType,
    entityId: params.entityId ?? null,
    details: params.details ?? "",
  });
}

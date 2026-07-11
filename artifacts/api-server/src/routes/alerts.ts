import { Router, type IRouter } from "express";
import { and, desc, eq } from "drizzle-orm";
import { db, alertsTable, batchesTable } from "@workspace/db";
import {
  ListAlertsQueryParams,
  ListAlertsResponse,
  MarkAlertReadParams,
  MarkAlertReadResponse,
  DeleteAlertParams,
} from "@workspace/api-zod";
import { requireAuth } from "../middlewares/auth";
import { recordAudit } from "../lib/audit";

const router: IRouter = Router();

function alertQuery() {
  return db
    .select({
      id: alertsTable.id,
      batchId: alertsTable.batchId,
      batchCode: batchesTable.batchCode,
      type: alertsTable.type,
      severity: alertsTable.severity,
      message: alertsTable.message,
      isRead: alertsTable.isRead,
      createdAt: alertsTable.createdAt,
    })
    .from(alertsTable)
    .leftJoin(batchesTable, eq(alertsTable.batchId, batchesTable.id));
}

router.get("/alerts", requireAuth, async (req, res): Promise<void> => {
  const params = ListAlertsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const conditions = [];
  if (params.data.isRead !== undefined) conditions.push(eq(alertsTable.isRead, params.data.isRead));
  if (params.data.severity) conditions.push(eq(alertsTable.severity, params.data.severity));

  const query = alertQuery().orderBy(desc(alertsTable.createdAt));
  const items = conditions.length > 0 ? await query.where(and(...conditions)) : await query;

  res.json(ListAlertsResponse.parse(items));
});

router.patch("/alerts/:id/read", requireAuth, async (req, res): Promise<void> => {
  const params = MarkAlertReadParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [updated] = await db
    .update(alertsTable)
    .set({ isRead: true })
    .where(eq(alertsTable.id, params.data.id))
    .returning();
  if (!updated) {
    res.status(404).json({ error: "Alert not found" });
    return;
  }

  const [row] = await alertQuery().where(eq(alertsTable.id, updated.id));
  res.json(MarkAlertReadResponse.parse(row));
});

router.delete("/alerts/:id", requireAuth, async (req, res): Promise<void> => {
  const params = DeleteAlertParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [alert] = await db.delete(alertsTable).where(eq(alertsTable.id, params.data.id)).returning();
  if (!alert) {
    res.status(404).json({ error: "Alert not found" });
    return;
  }
  await recordAudit({ userId: req.auth!.userId, action: "delete", entityType: "alert", entityId: params.data.id });
  res.sendStatus(204);
});

export default router;

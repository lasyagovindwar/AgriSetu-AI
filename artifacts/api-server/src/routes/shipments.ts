import { Router, type IRouter } from "express";
import { desc, eq } from "drizzle-orm";
import { db, batchesTable, shipmentsTable } from "@workspace/db";
import {
  ListShipmentsQueryParams,
  ListShipmentsResponse,
  CreateShipmentBody,
  CreateShipmentResponse,
  GetShipmentParams,
  GetShipmentResponse,
  UpdateShipmentParams,
  UpdateShipmentBody,
  UpdateShipmentResponse,
  DeleteShipmentParams,
} from "@workspace/api-zod";
import { requireAuth } from "../middlewares/auth";
import { recordAudit } from "../lib/audit";

const router: IRouter = Router();

function computePriorityScore(riskScore: number, delayHours: number, distanceKm: number): number {
  return Math.round(riskScore * 0.6 + Math.min(delayHours, 48) * 1.2 + Math.min(distanceKm, 1500) / 30);
}

function shipmentQuery() {
  return db
    .select({
      id: shipmentsTable.id,
      batchId: shipmentsTable.batchId,
      batchCode: batchesTable.batchCode,
      origin: shipmentsTable.origin,
      destination: shipmentsTable.destination,
      vehicleType: shipmentsTable.vehicleType,
      distanceKm: shipmentsTable.distanceKm,
      delayHours: shipmentsTable.delayHours,
      priorityScore: shipmentsTable.priorityScore,
      status: shipmentsTable.status,
      departedAt: shipmentsTable.departedAt,
      eta: shipmentsTable.eta,
      createdAt: shipmentsTable.createdAt,
    })
    .from(shipmentsTable)
    .innerJoin(batchesTable, eq(shipmentsTable.batchId, batchesTable.id));
}

router.get("/shipments", requireAuth, async (req, res): Promise<void> => {
  const params = ListShipmentsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const query = shipmentQuery().orderBy(desc(shipmentsTable.priorityScore));
  const items = params.data.status
    ? await query.where(eq(shipmentsTable.status, params.data.status))
    : await query;

  res.json(ListShipmentsResponse.parse(items));
});

router.post("/shipments", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateShipmentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [batch] = await db.select().from(batchesTable).where(eq(batchesTable.id, parsed.data.batchId));
  if (!batch) {
    res.status(400).json({ error: "Batch not found" });
    return;
  }

  const priorityScore = computePriorityScore(batch.riskScore, parsed.data.delayHours, parsed.data.distanceKm);

  const [shipment] = await db
    .insert(shipmentsTable)
    .values({ ...parsed.data, priorityScore })
    .returning();

  await recordAudit({ userId: req.auth!.userId, action: "create", entityType: "shipment", entityId: shipment.id });

  const [row] = await shipmentQuery().where(eq(shipmentsTable.id, shipment.id));
  res.status(201).json(CreateShipmentResponse.parse(row));
});

router.get("/shipments/:id", requireAuth, async (req, res): Promise<void> => {
  const params = GetShipmentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [row] = await shipmentQuery().where(eq(shipmentsTable.id, params.data.id));
  if (!row) {
    res.status(404).json({ error: "Shipment not found" });
    return;
  }
  res.json(GetShipmentResponse.parse(row));
});

router.patch("/shipments/:id", requireAuth, async (req, res): Promise<void> => {
  const params = UpdateShipmentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateShipmentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [existing] = await db.select().from(shipmentsTable).where(eq(shipmentsTable.id, params.data.id));
  if (!existing) {
    res.status(404).json({ error: "Shipment not found" });
    return;
  }
  const [batch] = await db.select().from(batchesTable).where(eq(batchesTable.id, existing.batchId));

  const priorityScore = computePriorityScore(
    batch.riskScore,
    parsed.data.delayHours ?? existing.delayHours,
    parsed.data.distanceKm ?? existing.distanceKm,
  );

  const [updated] = await db
    .update(shipmentsTable)
    .set({ ...parsed.data, priorityScore })
    .where(eq(shipmentsTable.id, params.data.id))
    .returning();

  await recordAudit({ userId: req.auth!.userId, action: "update", entityType: "shipment", entityId: updated.id });

  const [row] = await shipmentQuery().where(eq(shipmentsTable.id, updated.id));
  res.json(UpdateShipmentResponse.parse(row));
});

router.delete("/shipments/:id", requireAuth, async (req, res): Promise<void> => {
  const params = DeleteShipmentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [shipment] = await db.delete(shipmentsTable).where(eq(shipmentsTable.id, params.data.id)).returning();
  if (!shipment) {
    res.status(404).json({ error: "Shipment not found" });
    return;
  }
  await recordAudit({ userId: req.auth!.userId, action: "delete", entityType: "shipment", entityId: params.data.id });
  res.sendStatus(204);
});

export default router;

import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, warehousesTable } from "@workspace/db";
import {
  ListWarehousesResponse,
  CreateWarehouseBody,
  CreateWarehouseResponse,
  GetWarehouseParams,
  GetWarehouseResponse,
  UpdateWarehouseParams,
  UpdateWarehouseBody,
  UpdateWarehouseResponse,
  DeleteWarehouseParams,
} from "@workspace/api-zod";
import { requireAuth } from "../middlewares/auth";
import { recordAudit } from "../lib/audit";

const router: IRouter = Router();

router.get("/warehouses", requireAuth, async (_req, res): Promise<void> => {
  const warehouses = await db.select().from(warehousesTable).orderBy(warehousesTable.name);
  res.json(ListWarehousesResponse.parse(warehouses));
});

router.post("/warehouses", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateWarehouseBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [warehouse] = await db.insert(warehousesTable).values(parsed.data).returning();
  await recordAudit({
    userId: req.auth!.userId,
    action: "create",
    entityType: "warehouse",
    entityId: warehouse.id,
  });
  res.status(201).json(CreateWarehouseResponse.parse(warehouse));
});

router.get("/warehouses/:id", requireAuth, async (req, res): Promise<void> => {
  const params = GetWarehouseParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [warehouse] = await db
    .select()
    .from(warehousesTable)
    .where(eq(warehousesTable.id, params.data.id));
  if (!warehouse) {
    res.status(404).json({ error: "Warehouse not found" });
    return;
  }
  res.json(GetWarehouseResponse.parse(warehouse));
});

router.patch("/warehouses/:id", requireAuth, async (req, res): Promise<void> => {
  const params = UpdateWarehouseParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateWarehouseBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [warehouse] = await db
    .update(warehousesTable)
    .set(parsed.data)
    .where(eq(warehousesTable.id, params.data.id))
    .returning();
  if (!warehouse) {
    res.status(404).json({ error: "Warehouse not found" });
    return;
  }
  await recordAudit({
    userId: req.auth!.userId,
    action: "update",
    entityType: "warehouse",
    entityId: warehouse.id,
  });
  res.json(UpdateWarehouseResponse.parse(warehouse));
});

router.delete("/warehouses/:id", requireAuth, async (req, res): Promise<void> => {
  const params = DeleteWarehouseParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [warehouse] = await db
    .delete(warehousesTable)
    .where(eq(warehousesTable.id, params.data.id))
    .returning();
  if (!warehouse) {
    res.status(404).json({ error: "Warehouse not found" });
    return;
  }
  await recordAudit({
    userId: req.auth!.userId,
    action: "delete",
    entityType: "warehouse",
    entityId: params.data.id,
  });
  res.sendStatus(204);
});

export default router;

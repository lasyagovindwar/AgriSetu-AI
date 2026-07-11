import { Router, type IRouter } from "express";
import { desc, eq } from "drizzle-orm";
import { db, batchesTable, ordersTable } from "@workspace/db";
import {
  ListOrdersResponse,
  CreateOrderBody,
  CreateOrderResponse,
  GetOrderParams,
  GetOrderResponse,
  UpdateOrderParams,
  UpdateOrderBody,
  UpdateOrderResponse,
  DeleteOrderParams,
} from "@workspace/api-zod";
import { requireAuth } from "../middlewares/auth";
import { recordAudit } from "../lib/audit";

const router: IRouter = Router();

function orderQuery() {
  return db
    .select({
      id: ordersTable.id,
      batchId: ordersTable.batchId,
      batchCode: batchesTable.batchCode,
      customerName: ordersTable.customerName,
      quantity: ordersTable.quantity,
      status: ordersTable.status,
      createdAt: ordersTable.createdAt,
    })
    .from(ordersTable)
    .innerJoin(batchesTable, eq(ordersTable.batchId, batchesTable.id));
}

router.get("/orders", requireAuth, async (_req, res): Promise<void> => {
  const items = await orderQuery().orderBy(desc(ordersTable.createdAt));
  res.json(ListOrdersResponse.parse(items));
});

router.post("/orders", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [batch] = await db.select().from(batchesTable).where(eq(batchesTable.id, parsed.data.batchId));
  if (!batch) {
    res.status(400).json({ error: "Batch not found" });
    return;
  }

  const [order] = await db.insert(ordersTable).values(parsed.data).returning();
  await recordAudit({ userId: req.auth!.userId, action: "create", entityType: "order", entityId: order.id });

  const [row] = await orderQuery().where(eq(ordersTable.id, order.id));
  res.status(201).json(CreateOrderResponse.parse(row));
});

router.get("/orders/:id", requireAuth, async (req, res): Promise<void> => {
  const params = GetOrderParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [row] = await orderQuery().where(eq(ordersTable.id, params.data.id));
  if (!row) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  res.json(GetOrderResponse.parse(row));
});

router.patch("/orders/:id", requireAuth, async (req, res): Promise<void> => {
  const params = UpdateOrderParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db
    .update(ordersTable)
    .set(parsed.data)
    .where(eq(ordersTable.id, params.data.id))
    .returning();
  if (!updated) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  await recordAudit({ userId: req.auth!.userId, action: "update", entityType: "order", entityId: updated.id });

  const [row] = await orderQuery().where(eq(ordersTable.id, updated.id));
  res.json(UpdateOrderResponse.parse(row));
});

router.delete("/orders/:id", requireAuth, async (req, res): Promise<void> => {
  const params = DeleteOrderParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [order] = await db.delete(ordersTable).where(eq(ordersTable.id, params.data.id)).returning();
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  await recordAudit({ userId: req.auth!.userId, action: "delete", entityType: "order", entityId: params.data.id });
  res.sendStatus(204);
});

export default router;

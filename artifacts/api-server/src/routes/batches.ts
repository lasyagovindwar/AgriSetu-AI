import { Router, type IRouter } from "express";
import { and, asc, desc, eq, ilike, or, sql } from "drizzle-orm";
import { db, batchesTable, productsTable, warehousesTable } from "@workspace/db";
import {
  ListBatchesQueryParams,
  ListBatchesResponse,
  CreateBatchBody,
  CreateBatchResponse,
  ImportBatchesBody,
  ImportBatchesResponse,
  ExportBatchesQueryParams,
  GetBatchParams,
  GetBatchResponse,
  UpdateBatchParams,
  UpdateBatchBody,
  UpdateBatchResponse,
  DeleteBatchParams,
  PredictBatchParams,
  PredictBatchResponse,
  GetBatchQrCodeParams,
  GetBatchQrCodeResponse,
} from "@workspace/api-zod";
import { requireAuth } from "../middlewares/auth";
import { recordAudit } from "../lib/audit";
import { predictRisk } from "../lib/riskEngine";
import { toCsv, parseCsv } from "../lib/csv";
import QRCode from "qrcode";
import * as XLSX from "xlsx";

const router: IRouter = Router();

const batchSelect = {
  id: batchesTable.id,
  batchCode: batchesTable.batchCode,
  productId: batchesTable.productId,
  productName: productsTable.name,
  category: productsTable.category,
  warehouseId: batchesTable.warehouseId,
  warehouseName: warehousesTable.name,
  quantity: batchesTable.quantity,
  manufacturingDate: batchesTable.manufacturingDate,
  expiryDate: batchesTable.expiryDate,
  temperature: batchesTable.temperature,
  humidity: batchesTable.humidity,
  transitTimeHours: batchesTable.transitTimeHours,
  storageDurationDays: batchesTable.storageDurationDays,
  distanceKm: batchesTable.distanceKm,
  vehicleType: batchesTable.vehicleType,
  delayHours: batchesTable.delayHours,
  riskScore: batchesTable.riskScore,
  spoilageLabel: batchesTable.spoilageLabel,
  remainingShelfLifeDays: batchesTable.remainingShelfLifeDays,
  confidenceScore: batchesTable.confidenceScore,
  recommendedAction: batchesTable.recommendedAction,
  status: batchesTable.status,
  createdAt: batchesTable.createdAt,
  updatedAt: batchesTable.updatedAt,
};

function batchQuery() {
  return db
    .select(batchSelect)
    .from(batchesTable)
    .innerJoin(productsTable, eq(batchesTable.productId, productsTable.id))
    .innerJoin(warehousesTable, eq(batchesTable.warehouseId, warehousesTable.id));
}

async function runPrediction(batchId: number): Promise<typeof batchSelect extends never ? never : Awaited<ReturnType<typeof batchQuery>>[number]> {
  const [row] = await batchQuery().where(eq(batchesTable.id, batchId));
  if (!row) {
    throw new Error("Batch not found");
  }

  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, row.productId));

  const prediction = predictRisk({
    idealTempMin: product.idealTempMin,
    idealTempMax: product.idealTempMax,
    idealHumidityMin: product.idealHumidityMin,
    idealHumidityMax: product.idealHumidityMax,
    shelfLifeDays: product.shelfLifeDays,
    temperature: row.temperature,
    humidity: row.humidity,
    transitTimeHours: row.transitTimeHours,
    storageDurationDays: row.storageDurationDays,
    distanceKm: row.distanceKm,
    delayHours: row.delayHours,
    manufacturingDate: new Date(row.manufacturingDate),
    expiryDate: new Date(row.expiryDate),
  });

  const [updated] = await db
    .update(batchesTable)
    .set({
      riskScore: prediction.riskScore,
      spoilageLabel: prediction.spoilageLabel,
      remainingShelfLifeDays: prediction.remainingShelfLifeDays,
      confidenceScore: prediction.confidenceScore,
      recommendedAction: prediction.recommendedAction,
    })
    .where(eq(batchesTable.id, batchId))
    .returning();

  return { ...row, ...updated };
}

router.get("/batches", requireAuth, async (req, res): Promise<void> => {
  const params = ListBatchesQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const { search, category, riskLevel, warehouseId, status, sortBy, sortDir, page, pageSize } = params.data;

  const conditions = [];
  if (search) {
    conditions.push(
      or(ilike(batchesTable.batchCode, `%${search}%`), ilike(productsTable.name, `%${search}%`)),
    );
  }
  if (category) conditions.push(eq(productsTable.category, category as never));
  if (riskLevel) conditions.push(eq(batchesTable.spoilageLabel, riskLevel));
  if (warehouseId) conditions.push(eq(batchesTable.warehouseId, warehouseId));
  if (status) conditions.push(eq(batchesTable.status, status));

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const sortColumn = {
    riskScore: batchesTable.riskScore,
    expiryDate: batchesTable.expiryDate,
    createdAt: batchesTable.createdAt,
    remainingShelfLifeDays: batchesTable.remainingShelfLifeDays,
    quantity: batchesTable.quantity,
  }[sortBy ?? "createdAt"];
  const orderFn = sortDir === "asc" ? asc : desc;

  const [items, [{ count }]] = await Promise.all([
    batchQuery()
      .where(whereClause)
      .orderBy(orderFn(sortColumn))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(batchesTable)
      .innerJoin(productsTable, eq(batchesTable.productId, productsTable.id))
      .innerJoin(warehousesTable, eq(batchesTable.warehouseId, warehousesTable.id))
      .where(whereClause),
  ]);

  res.json(ListBatchesResponse.parse({ items, total: count }));
});

router.post("/batches", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateBatchBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, parsed.data.productId));
  if (!product) {
    res.status(400).json({ error: "Product not found" });
    return;
  }

  const manufacturingDate = parsed.data.manufacturingDate.toISOString().slice(0, 10);
  const expiryDate = parsed.data.expiryDate.toISOString().slice(0, 10);

  const prediction = predictRisk({
    idealTempMin: product.idealTempMin,
    idealTempMax: product.idealTempMax,
    idealHumidityMin: product.idealHumidityMin,
    idealHumidityMax: product.idealHumidityMax,
    shelfLifeDays: product.shelfLifeDays,
    temperature: parsed.data.temperature,
    humidity: parsed.data.humidity,
    transitTimeHours: parsed.data.transitTimeHours,
    storageDurationDays: parsed.data.storageDurationDays,
    distanceKm: parsed.data.distanceKm,
    delayHours: parsed.data.delayHours,
    manufacturingDate: parsed.data.manufacturingDate,
    expiryDate: parsed.data.expiryDate,
  });

  const [batch] = await db
    .insert(batchesTable)
    .values({
      ...parsed.data,
      manufacturingDate,
      expiryDate,
      riskScore: prediction.riskScore,
      spoilageLabel: prediction.spoilageLabel,
      remainingShelfLifeDays: prediction.remainingShelfLifeDays,
      confidenceScore: prediction.confidenceScore,
      recommendedAction: prediction.recommendedAction,
    })
    .returning();

  await recordAudit({ userId: req.auth!.userId, action: "create", entityType: "batch", entityId: batch.id });

  const [row] = await batchQuery().where(eq(batchesTable.id, batch.id));
  res.status(201).json(CreateBatchResponse.parse(row));
});

router.post("/batches/import", requireAuth, async (req, res): Promise<void> => {
  const parsed = ImportBatchesBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const rows = parseCsv(parsed.data.csv);
  let created = 0;
  let failed = 0;
  const errors: string[] = [];

  const [products, warehouses] = await Promise.all([
    db.select().from(productsTable),
    db.select().from(warehousesTable),
  ]);
  const productByName = new Map(products.map((p) => [p.name.toLowerCase(), p]));
  const warehouseByName = new Map(warehouses.map((w) => [w.name.toLowerCase(), w]));

  for (const [index, row] of rows.entries()) {
    try {
      const product = productByName.get((row.product ?? "").toLowerCase());
      const warehouse = warehouseByName.get((row.warehouse ?? "").toLowerCase());
      if (!product || !warehouse) {
        throw new Error(`Row ${index + 2}: unknown product or warehouse`);
      }
      const manufacturingDate = new Date(row.manufacturingDate);
      const expiryDate = new Date(row.expiryDate);
      const input = {
        batchCode: row.batchCode,
        productId: product.id,
        warehouseId: warehouse.id,
        quantity: Number(row.quantity),
        temperature: Number(row.temperature),
        humidity: Number(row.humidity),
        transitTimeHours: Number(row.transitTimeHours ?? 0),
        storageDurationDays: Number(row.storageDurationDays ?? 0),
        distanceKm: Number(row.distanceKm ?? 0),
        delayHours: Number(row.delayHours ?? 0),
        vehicleType: (row.vehicleType || "refrigerated_truck") as (typeof batchesTable.$inferInsert)["vehicleType"],
      };
      const prediction = predictRisk({
        idealTempMin: product.idealTempMin,
        idealTempMax: product.idealTempMax,
        idealHumidityMin: product.idealHumidityMin,
        idealHumidityMax: product.idealHumidityMax,
        shelfLifeDays: product.shelfLifeDays,
        temperature: input.temperature,
        humidity: input.humidity,
        transitTimeHours: input.transitTimeHours,
        storageDurationDays: input.storageDurationDays,
        distanceKm: input.distanceKm,
        delayHours: input.delayHours,
        manufacturingDate,
        expiryDate,
      });
      await db.insert(batchesTable).values({
        ...input,
        manufacturingDate: manufacturingDate.toISOString().slice(0, 10),
        expiryDate: expiryDate.toISOString().slice(0, 10),
        riskScore: prediction.riskScore,
        spoilageLabel: prediction.spoilageLabel,
        remainingShelfLifeDays: prediction.remainingShelfLifeDays,
        confidenceScore: prediction.confidenceScore,
        recommendedAction: prediction.recommendedAction,
      });
      created++;
    } catch (err) {
      failed++;
      errors.push(err instanceof Error ? err.message : "Unknown import error");
    }
  }

  await recordAudit({ userId: req.auth!.userId, action: "import", entityType: "batch", details: `${created} created, ${failed} failed` });
  res.json(ImportBatchesResponse.parse({ created, failed, errors }));
});

router.get("/batches/export", requireAuth, async (req, res): Promise<void> => {
  const params = ExportBatchesQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const rows = await batchQuery().orderBy(desc(batchesTable.createdAt));

  if (params.data.format === "xlsx") {
    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Batches");
    const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" }) as Buffer;
    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("Content-Disposition", "attachment; filename=batches.xlsx");
    res.send(buffer);
    return;
  }

  const csv = toCsv(rows);
  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", "attachment; filename=batches.csv");
  res.send(csv);
});

router.get("/batches/:id", requireAuth, async (req, res): Promise<void> => {
  const params = GetBatchParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [row] = await batchQuery().where(eq(batchesTable.id, params.data.id));
  if (!row) {
    res.status(404).json({ error: "Batch not found" });
    return;
  }
  res.json(GetBatchResponse.parse(row));
});

router.patch("/batches/:id", requireAuth, async (req, res): Promise<void> => {
  const params = UpdateBatchParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateBatchBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [existing] = await db.select().from(batchesTable).where(eq(batchesTable.id, params.data.id));
  if (!existing) {
    res.status(404).json({ error: "Batch not found" });
    return;
  }

  const productId = parsed.data.productId ?? existing.productId;
  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, productId));
  if (!product) {
    res.status(400).json({ error: "Product not found" });
    return;
  }

  const manufacturingDate = parsed.data.manufacturingDate ?? new Date(existing.manufacturingDate);
  const expiryDate = parsed.data.expiryDate ?? new Date(existing.expiryDate);

  const prediction = predictRisk({
    idealTempMin: product.idealTempMin,
    idealTempMax: product.idealTempMax,
    idealHumidityMin: product.idealHumidityMin,
    idealHumidityMax: product.idealHumidityMax,
    shelfLifeDays: product.shelfLifeDays,
    temperature: parsed.data.temperature ?? existing.temperature,
    humidity: parsed.data.humidity ?? existing.humidity,
    transitTimeHours: parsed.data.transitTimeHours ?? existing.transitTimeHours,
    storageDurationDays: parsed.data.storageDurationDays ?? existing.storageDurationDays,
    distanceKm: parsed.data.distanceKm ?? existing.distanceKm,
    delayHours: parsed.data.delayHours ?? existing.delayHours,
    manufacturingDate,
    expiryDate,
  });

  const [updated] = await db
    .update(batchesTable)
    .set({
      ...parsed.data,
      manufacturingDate: manufacturingDate.toISOString().slice(0, 10),
      expiryDate: expiryDate.toISOString().slice(0, 10),
      riskScore: prediction.riskScore,
      spoilageLabel: prediction.spoilageLabel,
      remainingShelfLifeDays: prediction.remainingShelfLifeDays,
      confidenceScore: prediction.confidenceScore,
      recommendedAction: prediction.recommendedAction,
    })
    .where(eq(batchesTable.id, params.data.id))
    .returning();

  await recordAudit({ userId: req.auth!.userId, action: "update", entityType: "batch", entityId: updated.id });

  const [row] = await batchQuery().where(eq(batchesTable.id, updated.id));
  res.json(UpdateBatchResponse.parse(row));
});

router.delete("/batches/:id", requireAuth, async (req, res): Promise<void> => {
  const params = DeleteBatchParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [batch] = await db.delete(batchesTable).where(eq(batchesTable.id, params.data.id)).returning();
  if (!batch) {
    res.status(404).json({ error: "Batch not found" });
    return;
  }
  await recordAudit({ userId: req.auth!.userId, action: "delete", entityType: "batch", entityId: params.data.id });
  res.sendStatus(204);
});

router.post("/batches/:id/predict", requireAuth, async (req, res): Promise<void> => {
  const params = PredictBatchParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [existing] = await db.select().from(batchesTable).where(eq(batchesTable.id, params.data.id));
  if (!existing) {
    res.status(404).json({ error: "Batch not found" });
    return;
  }

  await runPrediction(params.data.id);
  await recordAudit({ userId: req.auth!.userId, action: "predict", entityType: "batch", entityId: params.data.id });

  const [row] = await batchQuery().where(eq(batchesTable.id, params.data.id));
  res.json(PredictBatchResponse.parse(row));
});

router.get("/batches/:id/qrcode", requireAuth, async (req, res): Promise<void> => {
  const params = GetBatchQrCodeParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [batch] = await db.select().from(batchesTable).where(eq(batchesTable.id, params.data.id));
  if (!batch) {
    res.status(404).json({ error: "Batch not found" });
    return;
  }

  const dataUrl = await QRCode.toDataURL(
    JSON.stringify({ batchCode: batch.batchCode, batchId: batch.id, status: batch.status }),
  );
  res.json(GetBatchQrCodeResponse.parse({ dataUrl }));
});

export default router;

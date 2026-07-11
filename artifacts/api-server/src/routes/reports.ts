import { Router, type IRouter } from "express";
import { desc, eq, sql } from "drizzle-orm";
import { db, batchesTable, reportsTable, shipmentsTable, warehousesTable } from "@workspace/db";
import type { ReportSummary } from "@workspace/db";
import {
  ListReportsResponse,
  GenerateReportBody,
  GenerateReportResponse,
  GetReportParams,
  GetReportResponse,
  ExportReportQueryParams,
} from "@workspace/api-zod";
import { requireAuth } from "../middlewares/auth";
import { recordAudit } from "../lib/audit";
import { toCsv } from "../lib/csv";
import * as XLSX from "xlsx";

const router: IRouter = Router();

const reportTitles: Record<string, string> = {
  inventory_summary: "Inventory Summary Report",
  risk_analysis: "Risk Analysis Report",
  warehouse_performance: "Warehouse Performance Report",
  shipment_analytics: "Shipment Analytics Report",
};

async function buildSummary(): Promise<ReportSummary> {
  const [batchStats] = await db
    .select({
      totalBatches: sql<number>`count(*)::int`,
      highRiskCount: sql<number>`count(*) filter (where ${batchesTable.spoilageLabel} = 'high')::int`,
      mediumRiskCount: sql<number>`count(*) filter (where ${batchesTable.spoilageLabel} = 'medium')::int`,
      lowRiskCount: sql<number>`count(*) filter (where ${batchesTable.spoilageLabel} = 'low')::int`,
      avgRiskScore: sql<number>`coalesce(avg(${batchesTable.riskScore}), 0)::float`,
    })
    .from(batchesTable);

  const [[{ totalShipments }], [{ warehousesCovered }]] = await Promise.all([
    db.select({ totalShipments: sql<number>`count(*)::int` }).from(shipmentsTable),
    db.select({ warehousesCovered: sql<number>`count(*)::int` }).from(warehousesTable),
  ]);

  return {
    totalBatches: batchStats.totalBatches,
    highRiskCount: batchStats.highRiskCount,
    mediumRiskCount: batchStats.mediumRiskCount,
    lowRiskCount: batchStats.lowRiskCount,
    avgRiskScore: Math.round(batchStats.avgRiskScore * 10) / 10,
    totalShipments,
    warehousesCovered,
  };
}

router.get("/reports", requireAuth, async (_req, res): Promise<void> => {
  const items = await db.select().from(reportsTable).orderBy(desc(reportsTable.generatedAt));
  res.json(ListReportsResponse.parse(items));
});

router.post("/reports", requireAuth, async (req, res): Promise<void> => {
  const parsed = GenerateReportBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const summary = await buildSummary();
  const [report] = await db
    .insert(reportsTable)
    .values({ title: reportTitles[parsed.data.type], type: parsed.data.type, summary })
    .returning();

  await recordAudit({ userId: req.auth!.userId, action: "generate", entityType: "report", entityId: report.id });
  res.status(201).json(GenerateReportResponse.parse(report));
});

router.get("/reports/export", requireAuth, async (req, res): Promise<void> => {
  const params = ExportReportQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [report] = await db.select().from(reportsTable).where(eq(reportsTable.id, params.data.reportId));
  if (!report) {
    res.status(404).json({ error: "Report not found" });
    return;
  }

  const rows = [{ title: report.title, type: report.type, generatedAt: report.generatedAt, ...report.summary }];

  if (params.data.format === "xlsx") {
    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Report");
    const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" }) as Buffer;
    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("Content-Disposition", `attachment; filename=report-${report.id}.xlsx`);
    res.send(buffer);
    return;
  }

  const csv = toCsv(rows);
  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", `attachment; filename=report-${report.id}.csv`);
  res.send(csv);
});

router.get("/reports/:id", requireAuth, async (req, res): Promise<void> => {
  const params = GetReportParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [report] = await db.select().from(reportsTable).where(eq(reportsTable.id, params.data.id));
  if (!report) {
    res.status(404).json({ error: "Report not found" });
    return;
  }
  res.json(GetReportResponse.parse(report));
});

export default router;

import { boolean, integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { batchesTable } from "./batches";

export const alertTypes = [
  "spoilage_risk",
  "temperature_breach",
  "delay",
  "expiry_soon",
  "low_stock",
] as const;

export const alertSeverities = ["low", "medium", "high", "critical"] as const;

export const alertsTable = pgTable("alerts", {
  id: serial("id").primaryKey(),
  batchId: integer("batch_id")
    .notNull()
    .references(() => batchesTable.id),
  type: text("type", { enum: alertTypes }).notNull(),
  severity: text("severity", { enum: alertSeverities }).notNull(),
  message: text("message").notNull(),
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertAlertSchema = createInsertSchema(alertsTable).omit({
  id: true,
  createdAt: true,
});
export type InsertAlert = z.infer<typeof insertAlertSchema>;
export type Alert = typeof alertsTable.$inferSelect;

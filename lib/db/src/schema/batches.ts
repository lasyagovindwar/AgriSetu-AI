import {
  date,
  doublePrecision,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { productsTable } from "./products";
import { warehousesTable } from "./warehouses";

export const vehicleTypes = [
  "refrigerated_truck",
  "open_truck",
  "rail",
  "air",
  "van",
] as const;

export const spoilageLabels = ["low", "medium", "high"] as const;

export const batchStatuses = [
  "in_storage",
  "in_transit",
  "delivered",
  "disposed",
] as const;

export const batchesTable = pgTable("batches", {
  id: serial("id").primaryKey(),
  batchCode: text("batch_code").notNull().unique(),
  productId: integer("product_id")
    .notNull()
    .references(() => productsTable.id),
  warehouseId: integer("warehouse_id")
    .notNull()
    .references(() => warehousesTable.id),
  quantity: integer("quantity").notNull(),
  manufacturingDate: date("manufacturing_date", { mode: "string" }).notNull(),
  expiryDate: date("expiry_date", { mode: "string" }).notNull(),
  temperature: doublePrecision("temperature").notNull(),
  humidity: doublePrecision("humidity").notNull(),
  transitTimeHours: doublePrecision("transit_time_hours").notNull().default(0),
  storageDurationDays: doublePrecision("storage_duration_days").notNull().default(0),
  distanceKm: doublePrecision("distance_km").notNull().default(0),
  vehicleType: text("vehicle_type", { enum: vehicleTypes }).notNull().default("refrigerated_truck"),
  delayHours: doublePrecision("delay_hours").notNull().default(0),
  riskScore: doublePrecision("risk_score").notNull().default(0),
  spoilageLabel: text("spoilage_label", { enum: spoilageLabels }).notNull().default("low"),
  remainingShelfLifeDays: doublePrecision("remaining_shelf_life_days").notNull().default(0),
  confidenceScore: doublePrecision("confidence_score").notNull().default(0),
  recommendedAction: text("recommended_action").notNull().default(""),
  status: text("status", { enum: batchStatuses }).notNull().default("in_storage"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const insertBatchSchema = createInsertSchema(batchesTable).omit({
  id: true,
  riskScore: true,
  spoilageLabel: true,
  remainingShelfLifeDays: true,
  confidenceScore: true,
  recommendedAction: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertBatch = z.infer<typeof insertBatchSchema>;
export type Batch = typeof batchesTable.$inferSelect;

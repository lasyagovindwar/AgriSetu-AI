import { doublePrecision, integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { batchesTable, vehicleTypes } from "./batches";

export const shipmentStatuses = ["pending", "in_transit", "delivered", "delayed"] as const;

export const shipmentsTable = pgTable("shipments", {
  id: serial("id").primaryKey(),
  batchId: integer("batch_id")
    .notNull()
    .references(() => batchesTable.id),
  origin: text("origin").notNull(),
  destination: text("destination").notNull(),
  vehicleType: text("vehicle_type", { enum: vehicleTypes }).notNull().default("refrigerated_truck"),
  distanceKm: doublePrecision("distance_km").notNull().default(0),
  delayHours: doublePrecision("delay_hours").notNull().default(0),
  priorityScore: doublePrecision("priority_score").notNull().default(0),
  status: text("status", { enum: shipmentStatuses }).notNull().default("pending"),
  departedAt: timestamp("departed_at", { withTimezone: true }),
  eta: timestamp("eta", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertShipmentSchema = createInsertSchema(shipmentsTable).omit({
  id: true,
  priorityScore: true,
  createdAt: true,
});
export type InsertShipment = z.infer<typeof insertShipmentSchema>;
export type Shipment = typeof shipmentsTable.$inferSelect;

import { doublePrecision, integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const warehouseTypes = ["cold_storage", "dry_storage", "hybrid"] as const;

export const warehousesTable = pgTable("warehouses", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  location: text("location").notNull(),
  type: text("type", { enum: warehouseTypes }).notNull(),
  capacityUnits: integer("capacity_units").notNull(),
  currentTemperature: doublePrecision("current_temperature").notNull(),
  currentHumidity: doublePrecision("current_humidity").notNull(),
  healthScore: doublePrecision("health_score").notNull().default(100),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertWarehouseSchema = createInsertSchema(warehousesTable).omit({
  id: true,
  createdAt: true,
});
export type InsertWarehouse = z.infer<typeof insertWarehouseSchema>;
export type Warehouse = typeof warehousesTable.$inferSelect;

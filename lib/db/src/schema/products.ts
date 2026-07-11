import { doublePrecision, integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const productCategories = [
  "fruits",
  "vegetables",
  "dairy",
  "meat",
  "seafood",
  "grains",
  "bakery",
] as const;

export const productsTable = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category", { enum: productCategories }).notNull(),
  idealTempMin: doublePrecision("ideal_temp_min").notNull(),
  idealTempMax: doublePrecision("ideal_temp_max").notNull(),
  idealHumidityMin: doublePrecision("ideal_humidity_min").notNull(),
  idealHumidityMax: doublePrecision("ideal_humidity_max").notNull(),
  shelfLifeDays: integer("shelf_life_days").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertProductSchema = createInsertSchema(productsTable).omit({
  id: true,
  createdAt: true,
});
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof productsTable.$inferSelect;

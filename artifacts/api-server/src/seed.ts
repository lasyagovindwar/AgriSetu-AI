import { db, batchesTable, productsTable, warehousesTable, shipmentsTable, alertsTable, ordersTable, usersTable, notificationsTable } from "@workspace/db";
import { hashPassword } from "./lib/auth";
import { predictRisk } from "./lib/riskEngine";
import { logger } from "./lib/logger";

async function main() {
  const existingUsers = await db.select().from(usersTable);
  if (existingUsers.length > 0) {
    logger.info("Seed data already present, skipping.");
    process.exit(0);
  }

  logger.info("Seeding AgriSetu AI demo data...");

  const users = await db
    .insert(usersTable)
    .values([
      { name: "Anaya Sharma", email: "admin@agrisetu.ai", passwordHash: await hashPassword("password123"), role: "admin" },
      { name: "Ravi Kumar", email: "farmer@agrisetu.ai", passwordHash: await hashPassword("password123"), role: "farmer" },
      { name: "Priya Nair", email: "warehouse@agrisetu.ai", passwordHash: await hashPassword("password123"), role: "warehouse_manager" },
      { name: "Vikram Singh", email: "distributor@agrisetu.ai", passwordHash: await hashPassword("password123"), role: "distributor" },
      { name: "Meera Iyer", email: "retailer@agrisetu.ai", passwordHash: await hashPassword("password123"), role: "retailer" },
      { name: "Arjun Rao", email: "kitchen@agrisetu.ai", passwordHash: await hashPassword("password123"), role: "cloud_kitchen" },
    ])
    .returning();

  const products = await db
    .insert(productsTable)
    .values([
      { name: "Alphonso Mangoes", category: "fruits", idealTempMin: 10, idealTempMax: 13, idealHumidityMin: 85, idealHumidityMax: 90, shelfLifeDays: 14 },
      { name: "Roma Tomatoes", category: "vegetables", idealTempMin: 12, idealTempMax: 15, idealHumidityMin: 90, idealHumidityMax: 95, shelfLifeDays: 10 },
      { name: "Fresh Paneer", category: "dairy", idealTempMin: 2, idealTempMax: 5, idealHumidityMin: 75, idealHumidityMax: 85, shelfLifeDays: 5 },
      { name: "Chicken Breast", category: "meat", idealTempMin: 0, idealTempMax: 4, idealHumidityMin: 80, idealHumidityMax: 85, shelfLifeDays: 4 },
      { name: "Prawns (Frozen)", category: "seafood", idealTempMin: -18, idealTempMax: -15, idealHumidityMin: 90, idealHumidityMax: 95, shelfLifeDays: 90 },
      { name: "Basmati Rice", category: "grains", idealTempMin: 15, idealTempMax: 25, idealHumidityMin: 55, idealHumidityMax: 65, shelfLifeDays: 365 },
      { name: "Sourdough Loaves", category: "bakery", idealTempMin: 18, idealTempMax: 22, idealHumidityMin: 50, idealHumidityMax: 60, shelfLifeDays: 3 },
      { name: "Spinach Bunches", category: "vegetables", idealTempMin: 1, idealTempMax: 4, idealHumidityMin: 90, idealHumidityMax: 98, shelfLifeDays: 6 },
    ])
    .returning();

  const warehouses = await db
    .insert(warehousesTable)
    .values([
      { name: "Pune Cold Hub", location: "Pune, Maharashtra", type: "cold_storage", capacityUnits: 12000, currentTemperature: 4.2, currentHumidity: 82, healthScore: 94 },
      { name: "Nashik Dry Depot", location: "Nashik, Maharashtra", type: "dry_storage", capacityUnits: 20000, currentTemperature: 24, currentHumidity: 58, healthScore: 88 },
      { name: "Bengaluru Hybrid Facility", location: "Bengaluru, Karnataka", type: "hybrid", capacityUnits: 15000, currentTemperature: 9.5, currentHumidity: 75, healthScore: 79 },
      { name: "Delhi Distribution Center", location: "Delhi NCR", type: "cold_storage", capacityUnits: 18000, currentTemperature: 6.8, currentHumidity: 88, healthScore: 65 },
    ])
    .returning();

  const vehicleTypes = ["refrigerated_truck", "open_truck", "rail", "air", "van"] as const;
  const now = new Date();

  type BatchSeed = {
    productIdx: number;
    warehouseIdx: number;
    quantity: number;
    daysOld: number;
    tempOffset: number;
    humidityOffset: number;
    transitTimeHours: number;
    storageDurationDays: number;
    distanceKm: number;
    delayHours: number;
    vehicleType: (typeof vehicleTypes)[number];
    status: "in_storage" | "in_transit" | "delivered" | "disposed";
  };

  const batchSeeds: BatchSeed[] = [
    { productIdx: 0, warehouseIdx: 0, quantity: 400, daysOld: 10, tempOffset: 3, humidityOffset: -2, transitTimeHours: 20, storageDurationDays: 8, distanceKm: 320, delayHours: 6, vehicleType: "refrigerated_truck", status: "in_storage" },
    { productIdx: 1, warehouseIdx: 2, quantity: 600, daysOld: 6, tempOffset: 0.5, humidityOffset: 1, transitTimeHours: 8, storageDurationDays: 4, distanceKm: 90, delayHours: 0, vehicleType: "van", status: "in_storage" },
    { productIdx: 2, warehouseIdx: 3, quantity: 150, daysOld: 4, tempOffset: 4, humidityOffset: -5, transitTimeHours: 5, storageDurationDays: 3, distanceKm: 40, delayHours: 3, vehicleType: "van", status: "in_transit" },
    { productIdx: 3, warehouseIdx: 3, quantity: 220, daysOld: 3, tempOffset: 6, humidityOffset: -3, transitTimeHours: 12, storageDurationDays: 2, distanceKm: 60, delayHours: 8, vehicleType: "refrigerated_truck", status: "in_transit" },
    { productIdx: 4, warehouseIdx: 0, quantity: 800, daysOld: 30, tempOffset: 0, humidityOffset: 0, transitTimeHours: 30, storageDurationDays: 20, distanceKm: 500, delayHours: 0, vehicleType: "refrigerated_truck", status: "in_storage" },
    { productIdx: 5, warehouseIdx: 1, quantity: 5000, daysOld: 40, tempOffset: 1, humidityOffset: 2, transitTimeHours: 15, storageDurationDays: 30, distanceKm: 200, delayHours: 0, vehicleType: "rail", status: "in_storage" },
    { productIdx: 6, warehouseIdx: 2, quantity: 90, daysOld: 1, tempOffset: 1, humidityOffset: 2, transitTimeHours: 3, storageDurationDays: 1, distanceKm: 25, delayHours: 1, vehicleType: "van", status: "in_storage" },
    { productIdx: 7, warehouseIdx: 3, quantity: 130, daysOld: 4, tempOffset: 5, humidityOffset: -8, transitTimeHours: 10, storageDurationDays: 4, distanceKm: 55, delayHours: 5, vehicleType: "open_truck", status: "in_transit" },
    { productIdx: 0, warehouseIdx: 2, quantity: 250, daysOld: 12, tempOffset: 7, humidityOffset: -10, transitTimeHours: 40, storageDurationDays: 11, distanceKm: 610, delayHours: 14, vehicleType: "open_truck", status: "in_transit" },
    { productIdx: 3, warehouseIdx: 0, quantity: 60, daysOld: 3.5, tempOffset: 0.2, humidityOffset: 0, transitTimeHours: 6, storageDurationDays: 3, distanceKm: 30, delayHours: 0, vehicleType: "refrigerated_truck", status: "delivered" },
    { productIdx: 2, warehouseIdx: 0, quantity: 180, daysOld: 5, tempOffset: 6, humidityOffset: -12, transitTimeHours: 18, storageDurationDays: 4, distanceKm: 200, delayHours: 10, vehicleType: "open_truck", status: "in_storage" },
    { productIdx: 1, warehouseIdx: 3, quantity: 340, daysOld: 9, tempOffset: 3.5, humidityOffset: -4, transitTimeHours: 14, storageDurationDays: 9, distanceKm: 140, delayHours: 4, vehicleType: "refrigerated_truck", status: "in_storage" },
  ];

  const createdBatches = [];
  for (const [i, seed] of batchSeeds.entries()) {
    const product = products[seed.productIdx];
    const manufacturingDate = new Date(now.getTime() - seed.daysOld * 86400000);
    const expiryDate = new Date(manufacturingDate.getTime() + product.shelfLifeDays * 86400000);
    const temperature = product.idealTempMin + (product.idealTempMax - product.idealTempMin) / 2 + seed.tempOffset;
    const humidity = product.idealHumidityMin + (product.idealHumidityMax - product.idealHumidityMin) / 2 + seed.humidityOffset;

    const prediction = predictRisk({
      idealTempMin: product.idealTempMin,
      idealTempMax: product.idealTempMax,
      idealHumidityMin: product.idealHumidityMin,
      idealHumidityMax: product.idealHumidityMax,
      shelfLifeDays: product.shelfLifeDays,
      temperature,
      humidity,
      transitTimeHours: seed.transitTimeHours,
      storageDurationDays: seed.storageDurationDays,
      distanceKm: seed.distanceKm,
      delayHours: seed.delayHours,
      manufacturingDate,
      expiryDate,
    });

    const [batch] = await db
      .insert(batchesTable)
      .values({
        batchCode: `AGS-${2000 + i}`,
        productId: product.id,
        warehouseId: warehouses[seed.warehouseIdx].id,
        quantity: seed.quantity,
        manufacturingDate: manufacturingDate.toISOString().slice(0, 10),
        expiryDate: expiryDate.toISOString().slice(0, 10),
        temperature,
        humidity,
        transitTimeHours: seed.transitTimeHours,
        storageDurationDays: seed.storageDurationDays,
        distanceKm: seed.distanceKm,
        vehicleType: seed.vehicleType,
        delayHours: seed.delayHours,
        status: seed.status,
        riskScore: prediction.riskScore,
        spoilageLabel: prediction.spoilageLabel,
        remainingShelfLifeDays: prediction.remainingShelfLifeDays,
        confidenceScore: prediction.confidenceScore,
        recommendedAction: prediction.recommendedAction,
      })
      .returning();
    createdBatches.push(batch);
  }

  const cities: [string, string][] = [
    ["Pune", "Mumbai"],
    ["Nashik", "Pune"],
    ["Bengaluru", "Chennai"],
    ["Delhi", "Jaipur"],
    ["Pune", "Hyderabad"],
    ["Nashik", "Ahmedabad"],
  ];

  for (const [i, batch] of createdBatches.slice(0, 6).entries()) {
    const [origin, destination] = cities[i % cities.length];
    const priorityScore = Math.round(batch.riskScore * 0.6 + Math.min(batch.delayHours, 48) * 1.2 + Math.min(batch.distanceKm, 1500) / 30);
    await db.insert(shipmentsTable).values({
      batchId: batch.id,
      origin,
      destination,
      vehicleType: batch.vehicleType,
      distanceKm: batch.distanceKm,
      delayHours: batch.delayHours,
      priorityScore,
      status: batch.status === "delivered" ? "delivered" : batch.delayHours > 6 ? "delayed" : "in_transit",
      departedAt: new Date(now.getTime() - 6 * 3600000),
      eta: new Date(now.getTime() + 18 * 3600000),
    });
  }

  const highRiskBatches = createdBatches.filter((b) => b.spoilageLabel === "high");
  for (const batch of highRiskBatches) {
    await db.insert(alertsTable).values({
      batchId: batch.id,
      type: batch.temperature > 10 ? "temperature_breach" : "spoilage_risk",
      severity: batch.riskScore > 80 ? "critical" : "high",
      message: `Batch ${batch.batchCode} flagged ${batch.spoilageLabel} risk (score ${batch.riskScore}). ${batch.recommendedAction}`,
    });
  }
  const mediumRiskBatches = createdBatches.filter((b) => b.spoilageLabel === "medium").slice(0, 3);
  for (const batch of mediumRiskBatches) {
    await db.insert(alertsTable).values({
      batchId: batch.id,
      type: batch.delayHours > 4 ? "delay" : "expiry_soon",
      severity: "medium",
      message: `Batch ${batch.batchCode} approaching medium risk (score ${batch.riskScore}). ${batch.recommendedAction}`,
    });
  }

  await db.insert(ordersTable).values([
    { batchId: createdBatches[1].id, customerName: "GreenLeaf Retail", quantity: 120, status: "confirmed" },
    { batchId: createdBatches[4].id, customerName: "Coastal Foods Pvt Ltd", quantity: 300, status: "shipped" },
    { batchId: createdBatches[6].id, customerName: "Urban Kitchen Co-op", quantity: 40, status: "pending" },
    { batchId: createdBatches[9].id, customerName: "Metro Mart", quantity: 60, status: "delivered" },
  ]);

  await db.insert(notificationsTable).values([
    { userId: users[0].id, message: "Weekly risk analysis report is ready to generate.", type: "report" },
    { userId: users[2].id, message: "Delhi Distribution Center health score dropped below 70.", type: "warehouse" },
  ]);

  logger.info(
    { users: users.length, products: products.length, warehouses: warehouses.length, batches: createdBatches.length },
    "Seed data created.",
  );
  process.exit(0);
}

main().catch((err) => {
  logger.error({ err }, "Seed failed");
  process.exit(1);
});

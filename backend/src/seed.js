import { connectDB, closeDB } from "./db.js";
import { Stock } from "./models/Stock.js";

const DATA = [
  { name: "Paracetamol",  brand: "Acme",     code: "PARA-500", quantity: 50, alertLevel: 10, unit: "tab",    isActive: true },
  { name: "Amoxicillin",  brand: "HealthCo", code: "AMOX-250", quantity: 5,  alertLevel: 10, unit: "cap",    isActive: true },
  { name: "Ibuprofen",    brand: "MediCorp", code: "IBU-200",  quantity: 0,  alertLevel: 10, unit: "tab",    isActive: true },
  { name: "Cetirizine",   brand: "Allergo",  code: "CET-10",   quantity: 30, alertLevel: 8,  unit: "tab",    isActive: true },
  { name: "ORS",          brand: "Hydra",    code: "ORS-01",   quantity: 12, alertLevel: 5,  unit: "sachet", isActive: true }
];

async function run() {
  try {
    await connectDB();
    await Stock.syncIndexes();

    const ops = DATA.map(d => {
      const { name, ...rest } = d;
      return {
        updateOne: {
          filter: { name },
          update: { $setOnInsert: { name }, $set: rest },
          upsert: true,
        },
      };
    });

    const result = await Stock.bulkWrite(ops, { ordered: false });
    console.log(`✅ Seed complete → upserted: ${result.upsertedCount ?? 0}, updated: ${result.modifiedCount ?? 0}`);
  } catch (err) {
    console.error("❌ Seed failed:", err?.message || err);
    process.exitCode = 1;
  } finally {
    await closeDB();
  }
}

run();

import { connectDB, closeDB } from "../db.js";
import { Stock } from "../models/Stock.js";

async function run() {
  try {
    await connectDB();
    await Stock.syncIndexes();

    const items = [
      { name: "Paracetamol", brand: "Acme",       code: "PARA-500", quantity: 50, alertLevel: 10, unit: "tab",    isActive: true },
      { name: "Amoxicillin", brand: "HealthCo",   code: "AMOX-250", quantity: 5,  alertLevel: 10, unit: "cap",    isActive: true },
      { name: "Ibuprofen",   brand: "MediCorp",   code: "IBU-200",  quantity: 0,  alertLevel: 10, unit: "tab",    isActive: true },
    ];

    for (const it of items) {
      const { name, ...rest } = it; // don't set name twice
      await Stock.findOneAndUpdate(
        { name },
        { $setOnInsert: { name }, $set: rest },
        { upsert: true, new: true, runValidators: true }
      );
    }

    console.log("✅ Seeded stocks (created or updated).");
  } catch (e) {
    console.error("❌ Seed failed:", e.message);
    process.exitCode = 1;
  } finally {
    await closeDB();
  }
}

run();

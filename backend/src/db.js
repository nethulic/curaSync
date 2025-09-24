// backend/src/db.js
import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config();

const { MONGODB_URI, MONGODB_DBNAME } = process.env;

export async function connectDB() {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (!MONGODB_URI) throw new Error("Missing MONGODB_URI in .env");

  if (!mongoose.connection._hasListeners) {
    mongoose.connection.on("connected", () => {
      console.log(`✅ Mongoose connected (${mongoose.connection.name})`);
    });
    mongoose.connection.on("error", (err) => {
      console.error("❌ Mongoose error:", err?.message || err);
    });
    mongoose.connection.on("disconnected", () => {
      console.log("🔌 Mongoose disconnected");
    });
    mongoose.connection._hasListeners = true;
  }

  await mongoose.connect(MONGODB_URI, {
    dbName: MONGODB_DBNAME,
    // No keepAlive here. Minimal, modern options:
    serverSelectionTimeoutMS: 15000,
    family: 4,
  });

  return mongoose.connection;
}

export function getDB() {
  if (mongoose.connection.readyState !== 1) {
    throw new Error("Database not connected yet. Call connectDB() first.");
  }
  return mongoose;
}

export async function closeDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

// backend/src/server.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./db.js";
import stockRoutes from "./routes/stocks.js"; // <-- mount this

dotenv.config();

const app = express();

// Middlewares
app.use(cors()); // allow frontend on 3000 to call backend 5000
app.use(express.json()); // parse JSON bodies

// Health check
app.get("/api/health", (_req, res) => res.json({ ok: true }));

// API routes
app.use("/api/stocks", stockRoutes); // <-- IMPORTANT

// 404 for unknown API routes
app.use("/api/*", (_req, res) => res.status(404).json({ error: "Not found" }));

// Basic error handler
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || "Server error" });
});

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
  });

export default app; // optional (useful for tests)

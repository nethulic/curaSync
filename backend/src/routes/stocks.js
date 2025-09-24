import express from "express";
import Stock from "../models/Stock.js";

const router = express.Router();

// GET /api/stocks -> list all stocks
router.get("/", async (_req, res) => {
  const docs = await Stock.find().sort({ createdAt: -1 });
  res.json(docs);
});

// POST /api/stocks -> create a stock
router.post("/", async (req, res) => {
  try {
    const doc = await Stock.create(req.body);
    res.status(201).json(doc);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/stocks/:id -> delete by id
router.delete("/:id", async (req, res) => {
  await Stock.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

export default router;

// backend/src/models/Stock.js
import mongoose from "mongoose";

const StockSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      index: true,
    },
    name: { type: String, required: true, trim: true }, // no unique here
    brand: { type: String, trim: true, default: "" },
    quantity: { type: Number, required: true, default: 0, min: 0 },
    alertLevel: { type: Number, required: true, default: 5, min: 0 },
    unit: { type: String, required: true, default: "unit" },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("Stock", StockSchema);

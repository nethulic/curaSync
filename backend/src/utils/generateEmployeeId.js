// backend/src/utils/generateEmployeeId.js
import { Counter } from "../models/Counter.js";
//import { getNextSequence } from '../models/Counter.js';



export async function generateEmployeeId() {
  const counter = await Counter.findOneAndUpdate(
    { name: "employeeId" },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );

  const number = counter.seq.toString().padStart(4, "0"); // e.g., 0001
  return `EMP${number}`;
}

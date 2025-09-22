import express from "express";
import cors from "cors";
import morgan from "morgan";
import sessionRoutes from "./routes/sessionRoutes.js";
import appointmentRoutes from "./routes/appointmentRoutes.js";
import connectDB from "./config/db.js";

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// Connect to database
connectDB();

// Routes
app.use("/api/sessions", sessionRoutes);
app.use("/api/appointments", appointmentRoutes);

export default app;

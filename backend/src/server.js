// backend/server.js
import 'dotenv/config';            // load .env first
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';


// NOTE: paths assume your folders are inside backend/src/...
import { connectDB } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import patientRoutes from './routes/patientRoutes.js';
import staffRoutes from './routes/staffRoutes.js';

const app = express();

// Middleware
// app.use(cors());   //you can pass { origin: 'http://localhost:3000' } if you want to restrict

app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true, // allow cookies
}));

app.use(express.json());
app.use(morgan('dev'));
app.use(cookieParser());

// DB connect
connectDB(process.env.MONGO_URI);

// Health check (useful to confirm server is serving)
app.get('/api/health', (req, res) => {
  res.json({ ok: true, env: process.env.NODE_ENV || 'development' });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/staff', staffRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Error handler (so you see clear server errors)
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ message: err.message || 'Server error' });
});

// Start server — use 5000 to match your frontend calls
const port = process.env.PORT || 5000;
app.listen(port, () => {
  console.log(`🚀 Server running on http://localhost:${port}`);
});

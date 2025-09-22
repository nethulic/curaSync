// src/server.js
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const sessionRoutes = require('./routes/sessionRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const queueRoutes = require("./routes/queueRoutes");
const connectDB = require('./config/db'); // use our dedicated db.js file

const app = express();

// Middleware
app.use(express.json());

// allow frontend http://localhost:5173 etc.
app.use(cors()); 

// Connect to MongoDB
connectDB();

// health
app.get('/api/health', (req, res) => {
  res.json({ ok: true, env: process.env.NODE_ENV || 'dev' });
});

// Routes
app.use('/api/sessions', sessionRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use("/api/queue", queueRoutes);


// Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

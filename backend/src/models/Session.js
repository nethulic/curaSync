// src/models/Session.js
const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  doctor: { type: String, required: true },
  date: {
    type: Date,
    required: true
  },
  timeSlot: {
    type: String, // Could be a time range, e.g., "10:00 AM - 11:00 AM"
    required: true,
  },
  availableSlots: {
    type: Number,
    required: true,
    min: 0
  },
  totalSlots: { type: Number, required: true, min: 1 },
}, { timestamps: true });

sessionSchema.index({ doctor: 1, date: 1, timeSlot: 1 }, { unique: true });

module.exports = mongoose.model('Session', sessionSchema);

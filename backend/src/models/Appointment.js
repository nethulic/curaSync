// models/Appointment.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const AppointmentSchema = new Schema({
  patient: { type: Schema.Types.ObjectId, ref: 'User', default: null }, // online booking; null for walk-ins
  session: { type: Schema.Types.ObjectId, ref: 'Session', required: true },
  status: { type: String, default: 'Confirmed' },
  kind:   { type: String, enum: ['online', 'walkin'], default: 'online' },
  walkinInfo: {
    name: String,
    externalId: String,
  }
}, { timestamps: true });

// ✅ Unique only when patient is a real ObjectId (not null)
AppointmentSchema.index(
  { patient: 1, session: 1 },
  { unique: true, partialFilterExpression: { patient: { $type: 'objectId' } } }
);

module.exports = mongoose.model('Appointment', AppointmentSchema);

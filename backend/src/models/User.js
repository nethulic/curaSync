import mongoose from 'mongoose';
import { ROLES } from '../constants/roles.js';
import { getNextSequence } from './Counter.js';

// Helper: calculate age from dob
const calculateAge = (dob) => {
  const diff = new Date() - new Date(dob);
  const ageDate = new Date(diff);
  return Math.abs(ageDate.getUTCFullYear() - 1970);
};

const emergencyContactSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
});

const userSchema = new mongoose.Schema({
  // NEW: persistent public identifier
  patientId: { type: String, unique: true, sparse: true },

  fullName: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  phone: { type: String, required: true },
  gender: { type: String, enum: ['Male', 'Female', 'Other'], required: true },
  dob: { type: Date, required: true },

  // you keep a stored age field (auto-maintained on save)
  age: {
    type: Number,
    required: true,
    default: function () { return calculateAge(this.dob); }
  },

  emergencyContact: { type: emergencyContactSchema, required: true },
  role: { type: String, enum: Object.values(ROLES), required: true, default: ROLES.PATIENT },
  status: { type: String, enum: ['active', 'suspended', 'deleted'], default: 'active' },
}, { timestamps: true });

// Keep age in sync if dob changes
userSchema.pre('save', function (next) {
  this.age = calculateAge(this.dob);
  next();
});

// Auto-generate patientId for new PATIENTs
userSchema.pre('save', async function (next) {
  if (this.isNew && this.role === ROLES.PATIENT && !this.patientId) {
    const n = await getNextSequence('patient');       // e.g. 1,2,3...
    this.patientId = `PT-${String(n).padStart(6, '0')}`;
  }
  next();
});

export const User = mongoose.model('User', userSchema);

// backend/src/models/User.js
import mongoose from "mongoose";

const EmergencySchema = new mongoose.Schema(
  {
    name: { type: String, trim: true },
    relationship: { type: String, trim: true },
    phone: { type: String, trim: true, match: /^\d{10}$/ },
  },
  { _id: false }
);

const StaffCommonSchema = new mongoose.Schema(
  {
    employeeId: { type: String, index: true }, // auto-generated elsewhere
    shift: { type: String, enum: ["Morning", "Evening", "Night"] },
    address: { type: String, trim: true },
    joinDate: { type: Date },
    emergencyContact: EmergencySchema,
  },
  { _id: false }
);

const StaffDoctorSchema = new mongoose.Schema(
  {
    specialization: String,
    licenseNo: String,
    consultationRoom: String,
    maxDailyAppointments: { type: Number, default: 0 },
  },
  { _id: false }
);

const StaffNurseSchema = new mongoose.Schema(
  {
    certifications: { type: [String], default: [] },
  },
  { _id: false }
);

const StaffSchema = new mongoose.Schema(
  {
    common: StaffCommonSchema,
    doctor: StaffDoctorSchema,
    nurse: StaffNurseSchema,
    // receptionist/pharmacist/lab_technician use only 'common'
  },
  { _id: false }
);

const UserSchema = new mongoose.Schema(
  {
    // auth
    email: { type: String, unique: true, required: true, trim: true },
    passwordHash: { type: String, select: false },
    status: { type: String, enum: ["active", "suspended", "deleted"], default: "active" },

    // basic profile
    title: { type: String, enum: ["Mr", "Mrs", "Miss"], required: false },
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, trim: true, match: /^\d{10}$/, sparse: true },

    // roles
    role: {
      type: String,
      enum: [
        "patient",
        "admin",
        "doctor",
        "nurse",
        "receptionist",
        "pharmacist",
        "lab_technician",
      ],
      default: "patient",
    },

    // patient-only fields
    patientId: { type: String, index: true },
    gender: { type: String, enum: ["Male", "Female", "Other"], required: false },
    dob: { type: Date },
    age: { type: Number },
    emergencyContact: EmergencySchema,

    // staff-only fields
    staff: StaffSchema,
  },
  { timestamps: true }
);

// --- helpers ---
function calcAgeFromDob(dobDate) {
  if (!dobDate) return undefined;
  const today = new Date();
  let age = today.getFullYear() - dobDate.getFullYear();
  const m = today.getMonth() - dobDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dobDate.getDate())) age--;
  return age;
}

// Patient ID generation (PT-XXXXXX) if missing
UserSchema.pre("save", function (next) {
  if (this.isNew && this.role === "patient" && !this.patientId) {
    const n = Math.floor(100000 + Math.random() * 900000);
    this.patientId = `PT-${n}`;
  }
  // keep age in sync on save
  if (this.isModified("dob") || (this.dob && this.isNew)) {
    this.age = calcAgeFromDob(this.dob);
  }
  next();
});

// Keep age in sync when using findOneAndUpdate / findByIdAndUpdate
UserSchema.pre("findOneAndUpdate", function (next) {
  try {
    const update = this.getUpdate() || {};
    const $set = update.$set || update;
    if ($set && $set.dob) {
      const dobDate = new Date($set.dob);
      const age = calcAgeFromDob(dobDate);
      if (!update.$set) update.$set = {};
      update.$set.age = age;
      this.setUpdate(update);
    }
    next();
  } catch (e) {
    next(e);
  }
});

export const User = mongoose.model("User", UserSchema);

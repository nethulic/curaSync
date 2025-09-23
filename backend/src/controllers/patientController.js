// backend/src/controllers/patientController.js
import { User } from "../models/User.js";


// backend/src/controllers/patientController.js
import bcrypt from "bcryptjs";


/** Utility: basic allowlist for patient fields */
const pickPatientFields = (body = {}) => {
  const allow = [
    "fullName", "email", "phone", "gender", "dob",
    "emergencyContact",
  ];
  const out = {};
  for (const k of allow) if (body[k] !== undefined) out[k] = body[k];
  return out;
};

/** GET /api/staff/reception/patients?q=term
 *  Search by patientId, email, or name (case-insensitive).
 */
export const rxSearchPatients = async (req, res) => {
  try {
    const q = String(req.query?.q || "").trim();
    const find = { role: "patient" };
    if (q) {
      find.$or = [
        { patientId: { $regex: q, $options: "i" } },
        { email: { $regex: q, $options: "i" } },
        { fullName: { $regex: q, $options: "i" } },
      ];
    }
    const items = await User.find(find)
      .select("-passwordHash -__v")
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    res.json({ items, total: items.length });
  } catch (e) {
    res.status(400).json({ message: e.message || "Search failed" });
  }
};

/** GET /api/staff/reception/patients/:id */
export const rxGetPatient = async (req, res) => {
  try {
    const { id } = req.params || {};
    const u = await User.findById(id).select("-passwordHash -__v").lean();
    if (!u || u.role !== "patient") {
      return res.status(404).json({ message: "Patient not found" });
    }
    res.json(u);
  } catch (e) {
    res.status(400).json({ message: e.message || "Load failed" });
  }
};

/** POST /api/staff/reception/patients
 *  Register a new patient (optionally generate a starter password).
 *  Body: { fullName, email, phone, gender, dob, emergencyContact, password? }
 *  Returns: created patient (sans hash) and {initialPassword} if we generated it.
 */
export const rxCreatePatient = async (req, res) => {
  try {
    const base = pickPatientFields(req.body);
    if (!base.fullName || !base.email) {
      return res.status(400).json({ message: "fullName and email are required" });
    }
    const exists = await User.findOne({ email: base.email }).lean();
    if (exists) return res.status(400).json({ message: "Email already in use" });

    const initialPassword =
      req.body?.password && String(req.body.password).length >= 8
        ? String(req.body.password)
        : `Pt@${Math.floor(100000 + Math.random() * 900000)}`;

    const passwordHash = await bcrypt.hash(initialPassword, 10);

    const created = await User.create({
      ...base,
      dob: base.dob ? new Date(base.dob) : undefined,
      passwordHash,
      role: "patient",
      status: "active",
    });

    const safe = await User.findById(created._id).select("-passwordHash -__v").lean();
    res.status(201).json({ patient: safe, initialPassword });
  } catch (e) {
    res.status(400).json({ message: e.message || "Create failed" });
  }
};

/** PATCH /api/staff/reception/patients/:id
 *  Edit patient fields (no role/status/password here).
 */
export const rxUpdatePatient = async (req, res) => {
  try {
    const { id } = req.params || {};
    const payload = pickPatientFields(req.body);
    const updated = await User.findOneAndUpdate(
      { _id: id, role: "patient" },
      { $set: payload },
      { new: true, runValidators: true }
    ).select("-passwordHash -__v");
    if (!updated) return res.status(404).json({ message: "Patient not found" });
    res.json(updated);
  } catch (e) {
    res.status(400).json({ message: e.message || "Update failed" });
  }
};

/** DELETE /api/staff/reception/patients/:id */
export const rxDeletePatient = async (req, res) => {
  try {
    const { id } = req.params || {};
    const victim = await User.findOne({ _id: id, role: "patient" }).lean();
    if (!victim) return res.status(404).json({ message: "Patient not found" });
    await User.findByIdAndDelete(id);
    res.json({ ok: true });
  } catch (e) {
    res.status(400).json({ message: e.message || "Delete failed" });
  }
};








// List/get for patient-specific resources would be here if needed…

// GET /api/patients/me  (if you expose it; your UI reads /auth/me already)
export const getMe = async (req, res) => {
  try {
    const id = req.userId || req.user?._id || req.user?.id;
    if (!id) return res.status(401).json({ message: "Not authenticated" });
    const user = await User.findById(id).select("-passwordHash").lean();
    if (!user) return res.status(404).json({ message: "User not found" });
    return res.json(user);
  } catch (e) {
    return res.status(500).json({ message: e.message || "Failed to load profile" });
  }
};

// PATCH /api/patients/me
export const updateMe = async (req, res) => {
  try {
    const id = req.userId || req.user?._id || req.user?.id;
    if (!id) return res.status(401).json({ message: "Not authenticated" });

    const allow = [
      "fullName",
      "email",
      "phone",
      "gender",
      "dob",
      "emergencyContact",
    ];
    const payload = {};
    for (const k of allow) {
      if (req.body[k] !== undefined) payload[k] = req.body[k];
    }

    const updated = await User.findByIdAndUpdate(
      id,
      { $set: payload },
      { new: true, runValidators: true }
    ).select("-passwordHash");

    return res.json(updated);
  } catch (e) {
    return res.status(400).json({ message: e.message || "Failed to update profile" });
  }
};

// DELETE /api/patients/me
export const deleteMe = async (req, res) => {
  try {
    const id = req.userId || req.user?._id || req.user?.id;
    if (!id) return res.status(401).json({ message: "Not authenticated" });
    await User.findByIdAndDelete(id);
    return res.json({ ok: true });
  } catch (e) {
    return res.status(400).json({ message: e.message || "Failed to delete account" });
  }
};

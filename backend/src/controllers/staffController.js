// backend/src/controllers/staffController.js
import bcrypt from "bcryptjs";
import { User } from "../models/User.js";
import { ROLES } from "../constants/roles.js";
import {
  schemaByRole,
  updateSchemaByRole,
  baseStaffUpdateSchema,
} from "../validation/staffSchemas.js";
import { generateEmployeeId } from "../utils/generateEmployeeId.js";

/* ------------------------------------------------------------ *
 * Helpers
 * ------------------------------------------------------------ */
const SAFE_SELECT = "-passwordHash -__v";

const isStaffRole = (r) =>
  [
    ROLES.ADMIN,
    ROLES.DOCTOR,
    ROLES.NURSE,
    ROLES.RECEPTIONIST,
    ROLES.PHARMACIST,
    ROLES.LAB_TECHNICIAN,
  ].includes(r);

const normalizeQuery = (q = "") => String(q || "").trim();

/* ------------------------------------------------------------ *
 * STAFF SELF PROFILE (for any logged-in staff)
 * ------------------------------------------------------------ */

/** PATCH /api/staff/me
 *  Update the logged-in staff member’s own profile.
 *  - Cannot change role or status.
 *  - Cannot edit employeeId.
 *  - Uses the same per-role update schemas you defined for admin updates.
 */
export const updateMyProfile = async (req, res) => {


// me contains the DB user with role
const isAdmin = me.role === 'admin';

// If a non-admin tries to change shift or joinDate, reject
const askedShift = req.body?.staff?.common?.shift;
const askedJoinDate = req.body?.staff?.common?.joinDate;

if (!isAdmin && (askedShift !== undefined || askedJoinDate !== undefined)) {
  return res.status(403).json({
    message: "Only admins can change shift or join date.",
  });
}



// backend/src/controllers/staffController.js  (inside updateMyProfile)
const updates = {};
if (payload.fullName !== undefined) updates.fullName = payload.fullName;
if (payload.email !== undefined)    updates.email    = payload.email;
if (payload.phone !== undefined)    updates.phone    = payload.phone;

if (payload.staff?.common) {
  const c = payload.staff.common;
  if (c.shift !== undefined)                   updates["staff.common.shift"] = c.shift;
  if (c.address !== undefined)                 updates["staff.common.address"] = c.address;
  if (c.joinDate !== undefined)                updates["staff.common.joinDate"] = c.joinDate;
  if (c.emergencyContact?.name !== undefined)  updates["staff.common.emergencyContact.name"] = c.emergencyContact.name;
  if (c.emergencyContact?.relationship !== undefined)
                                               updates["staff.common.emergencyContact.relationship"] = c.emergencyContact.relationship;
  if (c.emergencyContact?.phone !== undefined) updates["staff.common.emergencyContact.phone"] = c.emergencyContact.phone;
}

if (payload.staff?.doctor) {
  const d = payload.staff.doctor;
  if (d.specialization !== undefined)         updates["staff.doctor.specialization"] = d.specialization;
  if (d.licenseNo !== undefined)              updates["staff.doctor.licenseNo"] = d.licenseNo;
  if (d.consultationRoom !== undefined)       updates["staff.doctor.consultationRoom"] = d.consultationRoom;
  if (d.maxDailyAppointments !== undefined)   updates["staff.doctor.maxDailyAppointments"] = d.maxDailyAppointments;
}

if (payload.staff?.nurse) {
  const n = payload.staff.nurse;
  if (n.certifications !== undefined)         updates["staff.nurse.certifications"] = n.certifications;
}

const updated = await User.findByIdAndUpdate(
  id,
  { $set: updates },
  { new: true, runValidators: true }
).select(SAFE_SELECT);





  try {
    const id = req.userId || req.user?._id || req.user?.id;
    if (!id) return res.status(401).json({ message: "Not authenticated" });

    // Determine role from DB to avoid spoofing role in body
    const me = await User.findById(id).select("role").lean();
    if (!me) return res.status(404).json({ message: "User not found" });

    // Strip forbidden fields (role/status/employeeId)
    const incoming = { ...req.body };
    delete incoming.role;
    delete incoming.status;
    if (incoming.staff?.common?.employeeId) {
      delete incoming.staff.common.employeeId;
    }

    const schema = updateSchemaByRole[me.role] || baseStaffUpdateSchema;
    const payload = await schema.unknown(false).validateAsync(incoming, {
      abortEarly: false,
    });

    const updated = await User.findByIdAndUpdate(
      id,
      { $set: payload },
      { new: true, runValidators: true }
    ).select(SAFE_SELECT);

    return res.json(updated);
  } catch (e) {
    if (e?.isJoi) {
      return res.status(400).json({
        message: "Validation failed",
        details: e.details.map((d) => d.message),
      });
    }
    return res.status(400).json({ message: e.message || "Update failed" });
  }
};

/** DELETE /api/staff/me
 *  Only admins may self-delete via this route.
 *  (Non-admins: 403. Admins can also be deleted via the admin panel.)
 */
export const deleteMyProfile = async (req, res) => {
  try {
    const id = req.userId || req.user?._id || req.user?.id;
    if (!id) return res.status(401).json({ message: "Not authenticated" });

    const me = await User.findById(id).select("role").lean();
    if (!me) return res.status(404).json({ message: "User not found" });

    if (me.role !== ROLES.ADMIN) {
      return res
        .status(403)
        .json({ message: "Only admins can delete their own profile" });
    }

    await User.findByIdAndDelete(id);
    return res.json({ ok: true });
  } catch (e) {
    return res.status(400).json({ message: e.message || "Delete failed" });
  }
};

/* ------------------------------------------------------------ *
 * ADMIN: LIST / CREATE / GET / UPDATE / DELETE STAFF
 * (These handlers are meant to be protected by requireRole('admin'))
 * ------------------------------------------------------------ */

/** GET /api/staff/admin/staff
 *  Query params:
 *   - role (optional): filter by staff role (doctor/nurse/.../admin)
 *   - status (optional): active/suspended
 *   - q (optional): case-insensitive search over name/email/phone/employeeId
 */
export const adminListStaff = async (req, res) => {
  try {
    const { role, status, q } = req.query || {};
    const find = { role: { $ne: ROLES.PATIENT } };

    if (role && isStaffRole(role)) find.role = role;
    if (status) find.status = status;

    // text-ish search
    const needle = normalizeQuery(q);
    if (needle) {
      find.$or = [
        { fullName: { $regex: needle, $options: "i" } },
        { email: { $regex: needle, $options: "i" } },
        { phone: { $regex: needle, $options: "i" } },
        { "staff.common.employeeId": { $regex: needle, $options: "i" } },
      ];
    }

    const items = await User.find(find).select(SAFE_SELECT).sort({ createdAt: -1 }).lean();
    return res.json({ items, total: items.length });
  } catch (e) {
    return res.status(400).json({ message: e.message || "Failed to list staff" });
  }
};

/** POST /api/staff/admin/staff
 *  Body must match per-role create schema (title, fullName, email, phone, password, status, staff.common{shift,joinDate,emergencyContact}, and role-specific blocks).
 *  - Auto-generates staff.common.employeeId (EMP0001…).
 *  - Enforces a max of 5 admins total.
 */
export const adminCreateStaff = async (req, res) => {
  try {
    const { role } = req.body || {};
    if (!role || !isStaffRole(role)) {
      return res.status(400).json({ message: "Invalid or missing role" });
    }

    // Enforce admin cap (max 5)
    if (role === ROLES.ADMIN) {
      const adminCount = await User.countDocuments({ role: ROLES.ADMIN });
      if (adminCount >= 5) {
        return res
          .status(400)
          .json({ message: "Admin limit reached (max 5 admins)" });
      }
    }

    const schema = schemaByRole[role];
    if (!schema) {
      return res.status(400).json({ message: "No schema for the specified role" });
    }

    const value = await schema.unknown(false).validateAsync(req.body, {
      abortEarly: false,
    });

    // unique email?
    const exists = await User.findOne({ email: value.email }).lean();
    if (exists) {
      return res.status(400).json({ message: "Email already in use" });
    }

    // hash password
    const passwordHash = await bcrypt.hash(value.password, 10);

    // generate employeeId
    const employeeId = await generateEmployeeId();

    // Build create payload
    const createDoc = {
      title: value.title,
      fullName: value.fullName,
      email: value.email,
      phone: value.phone,
      passwordHash,
      status: value.status,
      role,
      staff: {
        common: {
          ...value.staff.common,
          employeeId, // override/ensure
        },
      },
    };

    if (role === ROLES.DOCTOR) {
      createDoc.staff.doctor = { ...value.staff.doctor };
    }
    if (role === ROLES.NURSE) {
      createDoc.staff.nurse = { ...value.staff.nurse };
    }
    // receptionist / pharmacist / lab_technician use only 'common' block

    const created = await User.create(createDoc);
    const safe = await User.findById(created._id).select(SAFE_SELECT).lean();
    return res.status(201).json(safe);
  } catch (e) {
    if (e?.isJoi) {
      return res.status(400).json({
        message: "Validation failed",
        details: e.details.map((d) => d.message),
      });
    }
    return res.status(400).json({ message: e.message || "Failed to create staff" });
  }
};

/** GET /api/staff/admin/staff/:id */
export const adminGetStaff = async (req, res) => {
  try {
    const { id } = req.params || {};
    const user = await User.findById(id).select(SAFE_SELECT).lean();
    if (!user || user.role === ROLES.PATIENT) {
      return res.status(404).json({ message: "Staff member not found" });
    }
    return res.json(user);
  } catch (e) {
    return res.status(400).json({ message: e.message || "Failed to load staff" });
  }
};

/** PATCH /api/staff/admin/staff/:id
 *  - Role is immutable via this endpoint (use a dedicated flow if you ever need role changes).
 *  - Employee ID is immutable.
 *  - Uses per-role update schemas.
 */
export const adminUpdateStaff = async (req, res) => {
  try {
    const { id } = req.params || {};
    const existing = await User.findById(id).select("role").lean();
    if (!existing || existing.role === ROLES.PATIENT) {
      return res.status(404).json({ message: "Staff member not found" });
    }

    // strip forbidden fields
    const incoming = { ...req.body };
    delete incoming.role;
    if (incoming.staff?.common?.employeeId) {
      delete incoming.staff.common.employeeId;
    }

    const schema = updateSchemaByRole[existing.role] || baseStaffUpdateSchema;
    const payload = await schema.unknown(false).validateAsync(incoming, {
      abortEarly: false,
    });

    const updated = await User.findByIdAndUpdate(
      id,
      { $set: payload },
      { new: true, runValidators: true }
    ).select(SAFE_SELECT);

    return res.json(updated);
  } catch (e) {
    if (e?.isJoi) {
      return res.status(400).json({
        message: "Validation failed",
        details: e.details.map((d) => d.message),
      });
    }
    return res.status(400).json({ message: e.message || "Failed to update staff" });
  }
};

/** DELETE /api/staff/admin/staff/:id */
export const adminDeleteStaff = async (req, res) => {
  try {
    const { id } = req.params || {};
    const victim = await User.findById(id).select("role").lean();
    if (!victim || victim.role === ROLES.PATIENT) {
      return res.status(404).json({ message: "Staff member not found" });
    }

    await User.findByIdAndDelete(id);
    return res.json({ ok: true });
  } catch (e) {
    return res.status(400).json({ message: e.message || "Failed to delete staff" });
  }
};

/* ------------------------------------------------------------ *
 * Optional dev utilities (guard with admin route-level middleware)
 * ------------------------------------------------------------ */

/** POST /api/staff/dev/seed-admin
 *  Quickly seed an admin if none exists (safe idempotent behavior).
 */
export const devSeedAdmin = async (_req, res) => {
  try {
    const email = "admin@curasync.com";
    const exists = await User.findOne({ email }).lean();
    if (exists) {
      return res.json({ ok: true, message: "Admin already exists" });
    }
    const employeeId = await generateEmployeeId();
    const passwordHash = await bcrypt.hash("Admin@123", 10);
    const created = await User.create({
      title: "Mr",
      fullName: "System Admin",
      email,
      phone: "0771234567",
      passwordHash,
      role: ROLES.ADMIN,
      status: "active",
      staff: {
        common: {
          employeeId,
          shift: "Morning",
          address: "HQ",
          joinDate: new Date(),
          emergencyContact: {
            name: "HQ",
            relationship: "Ops",
            phone: "0770000000",
          },
        },
      },
    });
    const safe = await User.findById(created._id).select(SAFE_SELECT).lean();
    return res.status(201).json({ ok: true, admin: safe });
  } catch (e) {
    return res.status(400).json({ message: e.message || "Seed failed" });
  }
};

/** GET /api/staff/dev/users
 *  Debug helper: return recent users (non-sensitive fields).
 */
export const devListUsers = async (_req, res) => {
  try {
    const items = await User.find({}).select(SAFE_SELECT).sort({ createdAt: -1 }).limit(100).lean();
    return res.json({ items, total: items.length });
  } catch (e) {
    return res.status(400).json({ message: e.message || "Failed to list users" });
  }
};

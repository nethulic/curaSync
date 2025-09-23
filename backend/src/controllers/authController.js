// backend/src/controllers/authController.js
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { User } from "../models/User.js";

// --- helpers ---
const sign = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

const cookieOptsDev = {
  httpOnly: true,
  sameSite: "lax",   // keep LAX for localhost SPA
  secure: false,     // set true behind HTTPS in prod
  path: "/",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

// ───────────────────────────────────────────────────────────
// PATIENT REGISTER / LOGIN / ME / LOGOUT
// ───────────────────────────────────────────────────────────
export const register = async (req, res) => {
  try {
    const { fullName, email, password, phone, gender, dob, emergencyContact } =
      req.body || {};

    const exists = await User.findOne({ email }).lean();
    if (exists) {
      return res.status(400).json({ message: "Email already in use" });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
      fullName,
      email,
      passwordHash,
      phone,
      gender,
      dob: dob ? new Date(dob) : undefined,
      emergencyContact,
      role: "patient",
      status: "active",
    });

    // auto-login after register (optional). If you prefer not, remove this block.
    const token = sign(user._id.toString());
    res.cookie("token", token, cookieOptsDev);

    const safe = await User.findById(user._id).select("-passwordHash").lean();
    return res.status(201).json(safe);
  } catch (e) {
    return res.status(400).json({ message: e.message || "Registration failed" });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body || {};
    const user = await User.findOne({ email }).select("+passwordHash");
    if (!user || user.role !== "patient") {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    const ok = await bcrypt.compare(password, user.passwordHash || "");
    if (!ok) return res.status(401).json({ message: "Invalid credentials" });

    const token = sign(user._id.toString());
    res.cookie("token", token, cookieOptsDev);

    const safe = await User.findById(user._id).select("-passwordHash").lean();
    return res.json(safe);
  } catch (e) {
    return res.status(400).json({ message: e.message || "Login failed" });
  }
};

export const me = async (req, res) => {
  try {
    const id = req.userId || req.user?._id || req.user?.id;
    if (!id) return res.status(401).json({ message: "Not authenticated" });

    // 👉 Return FULL profile (minus passwordHash) so the profile screen has all fields
    const user = await User.findById(id).select("-passwordHash").lean();
    if (!user) return res.status(404).json({ message: "User not found" });
    return res.json(user);
  } catch (e) {
    return res.status(500).json({ message: e.message || "Failed to load profile" });
  }
};

export const logout = async (_req, res) => {
  res.clearCookie("token", { path: "/" });
  return res.json({ ok: true });
};

// ───────────────────────────────────────────────────────────
// (Optional) STAFF LOGIN / LOGOUT / ME — if you already have them elsewhere,
// keep those. Shown here only for completeness.
// ───────────────────────────────────────────────────────────
export const staffLogin = async (req, res) => {
  try {
    const { email, password } = req.body || {};
    const user = await User.findOne({ email }).select("+passwordHash");
    if (!user || user.role === "patient") {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    const ok = await bcrypt.compare(password, user.passwordHash || "");
    if (!ok) return res.status(401).json({ message: "Invalid credentials" });

    const token = sign(user._id.toString());
    // keep LAX for local dev; align with frontend axios withCredentials
    res.cookie("token", token, cookieOptsDev);

    const safe = await User.findById(user._id).select("-passwordHash").lean();
    return res.json(safe);
  } catch (e) {
    return res.status(400).json({ message: e.message || "Login failed" });
  }
};

export const staffMe = async (req, res) => {
  try {
    const id = req.userId || req.user?._id || req.user?.id;
    if (!id) return res.status(401).json({ message: "Not authenticated" });
    const user = await User.findById(id).select("-passwordHash").lean();
    if (!user || user.role === "patient") {
      return res.status(403).json({ message: "Forbidden" });
    }
    return res.json(user);
  } catch (e) {
    return res.status(500).json({ message: e.message || "Failed to load staff profile" });
  }
};

export const staffLogout = async (_req, res) => {
  res.clearCookie("token", { path: "/" });
  return res.json({ ok: true });
};

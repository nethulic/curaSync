import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { ROLES } from "../constants/roles.js";

// Auth guard — attaches a real Mongoose doc (so .id virtual works)
async function requireAuth(req, res, next) {
  try {
    const token = req.cookies?.token;
    if (!token) return res.status(401).json({ message: "Not authenticated" });

    const payload = jwt.verify(token, process.env.JWT_SECRET);

    // NOTE: do NOT use .lean() so req.user.id is available
    const user = await User.findById(payload.id).select("_id role status fullName email");
    if (!user) return res.status(401).json({ message: "User not found" });

    req.user = user;      // Mongoose doc with .id getter
    req.userId = user.id; // convenience
    next();
  } catch {
    return res.status(401).json({ message: "Invalid session" });
  }
}

function requireRole(...allowed) {
  const ok = allowed.flat();
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: "Not authenticated" });
    if (!ok.includes(req.user.role)) return res.status(403).json({ message: "Forbidden" });
    next();
  };
}

export default requireAuth;
export { requireAuth, requireRole, ROLES };

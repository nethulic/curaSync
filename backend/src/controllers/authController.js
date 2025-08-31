import { User } from '../models/User.js';
import bcrypt from 'bcrypt';
import { ROLES } from '../constants/roles.js';

console.log('>>> AUTH CONTROLLER (NO JWT) LOADED');

// ---- helpers ----
const calculateAge = (dob) => {
  const t = new Date(), b = new Date(dob);
  let age = t.getFullYear() - b.getFullYear();
  const m = t.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && t.getDate() < b.getDate())) age--;
  return age;
};

const validatePassword = (pw) => {
  if (!pw || pw.length < 6) return 'Password must be at least 6 characters';
  if (!/[A-Z]/.test(pw)) return 'Password must include an uppercase letter';
  if (!/[0-9]/.test(pw)) return 'Password must include a number';
  if (!/[!@#$%^&*]/.test(pw)) return 'Password must include a special character (!@#$%^&*)';
  return null;
};

// ---------------- REGISTER (no token) ----------------
export const patientRegister = async (req, res) => {
  try {
    console.log('HIT /api/auth/register');
    const { fullName, email, password, phone, gender, dob, emergencyContact } = req.body;

    // basic required
    if (!fullName || !email || !password || !phone || !gender || !dob || !emergencyContact?.name || !emergencyContact?.phone) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    // password policy
    const pwErr = validatePassword(password);
    if (pwErr) return res.status(400).json({ message: pwErr });

    // unique email
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already in use' });

    const passwordHash = await bcrypt.hash(password, 10);

    const user = new User({
      fullName,
      email,
      passwordHash,
      phone,
      gender,
      dob,
      emergencyContact,
      role: ROLES.PATIENT,
    });

    await user.save(); // <-- if your User model has the pre-save that creates patientId, it will be set here

    return res.status(201).json({
      message: 'Patient registered',
      user: {
        patientId: user.patientId,                 // <-- include patientId
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        age: calculateAge(user.dob),
      },
    });
  } catch (err) {
    console.error('REGISTER ERROR:', err);
    return res.status(500).json({ message: err.message || 'Server error' });
  }
};

// ---------------- LOGIN (no token) ----------------
export const patientLogin = async (req, res) => {
  try {
    console.log('HIT /api/auth/login');
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' });

    const user = await User.findOne({ email, role: ROLES.PATIENT });
    if (!user) return res.status(400).json({ message: 'User not found' });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(400).json({ message: 'Invalid credentials' });

    return res.json({
      message: 'Patient logged in',
      user: {
        patientId: user.patientId,                 // <-- include patientId
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        age: calculateAge(user.dob),
      },
    });
  } catch (err) {
    console.error('LOGIN ERROR:', err);
    return res.status(500).json({ message: err.message || 'Server error' });
  }
};

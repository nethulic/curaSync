import { User } from '../models/User.js';
import { ROLES } from '../constants/roles.js';

export const getPatientById = async (req, res) => {
  const { patientId } = req.params;
  const user = await User.findOne({ patientId, role: ROLES.PATIENT });
  if (!user) return res.status(404).json({ message: 'Patient not found' });
  res.json({ user });
};

export const updatePatientById = async (req, res) => {
  const { patientId } = req.params;
  const allowed = ['fullName', 'email', 'phone', 'gender', 'dob', 'emergencyContact'];
  const updates = {};
  for (const k of allowed) if (req.body[k] !== undefined) updates[k] = req.body[k];

  if (updates.email) {
    const exists = await User.findOne({ email: updates.email, patientId: { $ne: patientId } });
    if (exists) return res.status(400).json({ message: 'Email already in use' });
  }

  const user = await User.findOneAndUpdate(
    { patientId, role: ROLES.PATIENT },
    updates,
    { new: true }
  );
  if (!user) return res.status(404).json({ message: 'Patient not found' });
  res.json({ message: 'Profile updated', user });
};

export const deletePatientById = async (req, res) => {
  const { patientId } = req.params;
  const r = await User.deleteOne({ patientId, role: ROLES.PATIENT });
  if (!r.deletedCount) return res.status(404).json({ message: 'Patient not found' });
  res.json({ message: 'Account deleted' });
};

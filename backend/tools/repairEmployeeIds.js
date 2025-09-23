// backend/tools/repairEmployeeIds.js
import 'dotenv/config';
import mongoose from 'mongoose';
import { User } from '../src/models/User.js';
import { generateEmployeeId } from '../src/utils/generateEmployeeId.js';

(async () => {
  await mongoose.connect(process.env.MONGO_URI);

  const victims = await User.find({
    role: { $ne: 'patient' },
    $or: [
      { 'staff.common.employeeId': { $exists: false } },
      { 'staff.common.employeeId': { $in: [null, ''] } },
    ],
  });

  for (const u of victims) {
    u.staff ??= {};
    u.staff.common ??= {};
    u.staff.common.employeeId = await generateEmployeeId();
    await u.save();
    console.log('Repaired:', u.email, '→', u.staff.common.employeeId);
  }

  await mongoose.disconnect();
  console.log('Done.');
})();

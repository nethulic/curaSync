import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import { User } from '../models/User.js';
import { ROLES } from '../constants/roles.js';

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const email = 'admin@curasync.com';
  const plain = 'Admin@123';

  const exists = await User.findOne({ email });
  if (exists) {
    console.log('Admin already exists:', email);
  } else {
    const passwordHash = await bcrypt.hash(plain, 10);
    await User.create({
      fullName: 'System Admin',
      email,
      passwordHash,
      phone: '0771234567',
      role: ROLES.ADMIN,
      status: 'active',
      staff: {
        common: {
          employeeId: 'ADM001',
          shift: 'Morning',
          address: 'HQ',
          emergencyContact: { name: 'HQ', relationship: 'Ops', phone: '0770000000' },
          joinDate: new Date(),
          department: 'Administration',
        },
      },
    });
    console.log('Seeded admin:', email, 'password =', plain);
  }
  await mongoose.disconnect();
};

run().catch(e => { console.error(e); process.exit(1); });

// backend/src/config/db.js
import mongoose from 'mongoose';

export const connectDB = async (uri) => {
  try {
    if (!uri) {
      throw new Error('MONGO_URI is missing (check your .env in /backend)');
    }

    mongoose.set('strictQuery', true);
    // Turn on verbose logging to the console
    mongoose.set('debug', true);

    // If your URI doesn't include a database name, set one here:
    await mongoose.connect(uri, { dbName: 'curaSync' });

    console.log('✅ MongoDB connected');
  } catch (err) {
    console.error('❌ MongoDB connection error:', err.message);
    // Surface full error once for diagnostics
    if (err?.reason) console.error('reason:', err.reason);
    process.exit(1); // stop the server so you notice the failure
  }
};

import mongoose from 'mongoose';

export const connectDB = async (uri) => {
  mongoose.set('strictQuery', true);  // Set to avoid MongoDB deprecation warning
  await mongoose.connect(uri);  // Connect to the database using the URI
  console.log('✅ MongoDB connected');
};

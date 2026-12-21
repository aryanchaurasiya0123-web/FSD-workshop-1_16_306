import mongoose from 'mongoose';

/**
 * Connect to MongoDB using the configured URI.
 */
export const connectDB = async (uri) => {
  const mongoUri = uri || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/hrms_db';
  console.log('Connecting to MongoDB...');
  const conn = await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 5000,
  });
  console.log(`MongoDB connected: ${conn.connection.host}`);
  return conn;
};

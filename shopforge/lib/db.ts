// lib/db.ts
import mongoose from 'mongoose';

declare global {
  // Prevent multiple connections in Next.js dev (hot reload)
  // eslint-disable-next-line no-var
  var _mongooseConn: typeof mongoose | undefined;
}

export async function connectDB(): Promise<typeof mongoose> {
  if (global._mongooseConn) return global._mongooseConn;

  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI environment variable is not set');

  const conn = await mongoose.connect(uri, { bufferCommands: false });
  global._mongooseConn = conn;
  console.log('MongoDB connected');
  return conn;
}

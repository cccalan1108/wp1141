import mongoose from 'mongoose';

if (!process.env.MONGODB_URI) {
  throw new Error(
    'Please define the MONGODB_URI environment variable'
  );
}

const MONGODB_URI = process.env.MONGODB_URI.trim();

// 驗證 MongoDB URI 格式
if (!MONGODB_URI.startsWith('mongodb://') && !MONGODB_URI.startsWith('mongodb+srv://')) {
  const preview = MONGODB_URI.length > 0 ? MONGODB_URI.substring(0, Math.min(50, MONGODB_URI.length)) : '(empty)';
  console.error('MONGODB_URI value:', preview);
  throw new Error(
    `Invalid MONGODB_URI format. Expected connection string to start with "mongodb://" or "mongodb+srv://". Current value length: ${MONGODB_URI.length}, starts with: "${preview}"`
  );
}

declare global {
  var mongoose: { 
    conn: mongoose.Connection | null; 
    promise: Promise<mongoose.Connection> | null; 
  };
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

export async function connectDB() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false, 
    };
    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
      return mongoose.connection;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}


export default connectDB;
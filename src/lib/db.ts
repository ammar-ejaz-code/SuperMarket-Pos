import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/supermarket_pos";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  isConnected: boolean;
}

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache | undefined;
}

// Fixed: Changed 'let' to 'const' because the 'cached' reference itself is never reassigned
const cached: MongooseCache = global.mongooseCache || {
  conn: null,
  promise: null,
  isConnected: false,
};

if (!global.mongooseCache) {
  global.mongooseCache = cached;
}

export async function connectToDatabase(): Promise<{ isConnected: boolean }> {
  if (cached.conn) {
    return { isConnected: true };
  }

  if (!cached.promise) {
    const opts: mongoose.ConnectOptions = {
      bufferCommands: false,
      serverSelectionTimeoutMS: 2000, // 2-second timeout so it quickly fails gracefully if mongo is offline
    };

    cached.promise = mongoose
      .connect(MONGODB_URI, opts)
      .then((m) => {
        cached.isConnected = true;
        console.log("MongoDB connected successfully to:", MONGODB_URI);
        return m;
      })
      .catch((err) => {
        cached.promise = null;
        cached.isConnected = false;
        console.warn("MongoDB connection failed or not running:", err.message);
        return null as unknown as typeof mongoose;
      });
  }

  try {
    const res = await cached.promise;
    if (res) {
      cached.conn = res;
      cached.isConnected = true;
      return { isConnected: true };
    }
  } catch (err) {
    console.warn("MongoDB connection error:", err);
  }

  return { isConnected: false };
}

export function isMongoConnected(): boolean {
  return cached.isConnected && mongoose.connection.readyState === 1;
}
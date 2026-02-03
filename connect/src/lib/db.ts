import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error("Please define the MONGODB_URI environment variable inside .env.local");
}

/** * We use a specialized global type to avoid the 'middleware' deprecation 
 * and ensure compatibility with Next.js HMR (Hot Module Replacement).
 */
interface MongooseCache {
  conn: mongoose.Connection | null;
  promise: Promise<mongoose.Connection> | null;
}

declare global {
  // Use 'var' so it's accessible globally but scoped correctly for the proxy
  var mongoose: MongooseCache | undefined;
}

// In Next.js, we check the global object to prevent 
// creating a new connection on every hot reload.
let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

export async function connectToDatabase() {
  if (cached?.conn) {
    return cached.conn;
  }

  if (!cached?.promise) {
    const opts = {
      bufferCommands: false,
      // We removed 'middleware' related keys and stuck to standard options
    };

    cached!.promise = mongoose.connect(MONGODB_URI!, opts).then((mongooseInstance) => {
      console.log("=> New MongoDB Connection Established");
      return mongooseInstance.connection;
    });
  }

  try {
    cached!.conn = await cached!.promise;
  } catch (e) {
    cached!.promise = null;
    console.error("=> MongoDB Connection Error:", e);
    throw e;
  }

  return cached!.conn;
}
import mongoose from "mongoose";
import { env } from "./env.js";

export async function connectDatabase() {
  if (!env.mongoUri) {
    console.warn("MONGODB_URI is not set. API will use demo authentication until MongoDB is configured.");
    return;
  }

  try {
    await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 5000 });
    console.log("MongoDB connected");
  } catch (error) {
    await mongoose.disconnect().catch(() => undefined);
    const message = error instanceof Error ? error.message : "Unknown MongoDB connection error";
    console.warn(`MongoDB unavailable. API will use demo authentication. ${message}`);
  }
}

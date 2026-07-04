import bcrypt from "bcryptjs";
import mongoose, { InferSchemaType } from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String },
    avatarUrl: { type: String },
    googleId: { type: String },
    plan: { type: String, enum: ["free", "premium", "school"], default: "free" },
    conversionsToday: { type: Number, default: 0 },
    lastConversionAt: { type: Date }
  },
  { timestamps: true }
);

userSchema.methods.comparePassword = function comparePassword(password: string) {
  if (!this.passwordHash) return false;
  return bcrypt.compare(password, this.passwordHash);
};

userSchema.methods.toClient = function toClient() {
  return {
    id: this._id.toString(),
    name: this.name,
    email: this.email,
    avatarUrl: this.avatarUrl,
    plan: this.plan
  };
};

export type UserDocument = InferSchemaType<typeof userSchema> & {
  comparePassword(password: string): Promise<boolean>;
  toClient(): { id: string; name: string; email: string; avatarUrl?: string; plan: string };
};

export const User = mongoose.model("User", userSchema);

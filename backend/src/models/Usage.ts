import mongoose from "mongoose";

const usageSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    kind: { type: String, enum: ["ocr", "speech", "download", "share"], required: true },
    units: { type: Number, default: 1 },
    metadata: { type: mongoose.Schema.Types.Mixed }
  },
  { timestamps: true }
);

export const Usage = mongoose.model("Usage", usageSchema);

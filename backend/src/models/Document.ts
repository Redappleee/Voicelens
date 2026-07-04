import mongoose from "mongoose";

const documentSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true },
    type: { type: String, enum: ["image", "pdf", "scan", "clipboard"], required: true },
    language: { type: String, default: "eng" },
    text: { type: String, required: true },
    confidence: { type: Number, min: 0, max: 100, default: 0 },
    fileUrl: { type: String },
    favorite: { type: Boolean, default: false },
    playbackPosition: { type: Number, default: 0 },
    audioHistory: [
      {
        voice: String,
        language: String,
        position: Number,
        playedAt: { type: Date, default: Date.now }
      }
    ]
  },
  { timestamps: true }
);

documentSchema.methods.toClient = function toClient() {
  return {
    id: this._id.toString(),
    title: this.title,
    type: this.type,
    language: this.language,
    text: this.text,
    confidence: this.confidence,
    fileUrl: this.fileUrl,
    favorite: this.favorite,
    playbackPosition: this.playbackPosition,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt
  };
};

export const Document = mongoose.model("Document", documentSchema);

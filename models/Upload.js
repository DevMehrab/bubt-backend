import mongoose from "mongoose";

const uploadSchema = new mongoose.Schema(
  {
    imageUrl: { type: String, required: true },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

    // manual linking
    linkedTo: {
      type: String,
      enum: ["inventory", "log", "none"],
      default: "none",
    },
    itemId: { type: mongoose.Schema.Types.ObjectId, default: null },
  },
  { timestamps: true }
);

export default mongoose.model("Upload", uploadSchema);

import mongoose from "mongoose";

const wasteSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, required: true },
    itemName: { type: String, required: true },
    reason: { type: String, default: "expired" }, // expired, spoiled, leftover
    cost: { type: Number, default: 0 }, // cost lost due to waste
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model("Waste", wasteSchema);

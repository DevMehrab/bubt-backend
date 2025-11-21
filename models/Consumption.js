import mongoose from "mongoose";

const consumptionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, required: true },
  itemName: String,
  category: String,
  consumedAt: { type: Date, default: Date.now },
});

export default mongoose.model("Consumption", consumptionSchema);

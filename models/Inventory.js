import mongoose from "mongoose";

const inventorySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, required: true },
  name: String,
  category: String, // fruit, vegetable, dairy, grain, etc.
  quantity: Number,
  expiresAt: Date,
});

export default mongoose.model("Inventory", inventorySchema);

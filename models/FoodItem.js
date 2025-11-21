import mongoose from "mongoose";

const foodItemSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  category: { type: String, required: true }, // e.g. 'Vegetables', 'Dairy'
  defaultExpirationDays: { type: Number, default: 7 },
  averageCost: { type: Number },
  unit: { type: String },
});

const FoodItem = mongoose.model("FoodItem", foodItemSchema);
export default FoodItem;

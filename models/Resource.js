import mongoose from "mongoose";

const ResourceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    url: { type: String },
    category: { type: String, required: true },
    type: { type: String, required: true },
  },
  { timestamps: true }
);

const Resource = mongoose.model("Resource", ResourceSchema);
export default Resource;

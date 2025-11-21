import mongoose from "mongoose";
import Resource from "../models/Resource.js";
import { resourcesData } from "./resourcesData.js";

async function seedResources() {
  try {
    await mongoose.connect("mongodb://localhost:27017/hackathonDb");

    await Resource.deleteMany({});
    await Resource.insertMany(resourcesData);

    console.log("Resources seeded successfully!");
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

seedResources();

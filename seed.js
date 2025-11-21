import mongoose from "mongoose";
import Inventory from "./models/Inventory.js";
import FoodItem from "./models/FoodItem.js";
import Consumption from "./models/Consumption.js";

const MONGO_URI = "mongodb://localhost:27017/hackathonDb";

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("MongoDB connected");

    // Clear old seeds (optional)
    await Promise.all([
      Inventory.deleteMany({}),
      FoodItem.deleteMany({}),
      Consumption.deleteMany({}),
    ]);

    console.log("Old data wiped");

    // Dummy user ID (replace with a real user from your DB)
    const userId = "691daa71f8a4d9b6f115e3dc";

    // ----------------------------------------------------
    // 1) FOOD ITEMS SEED (Master list)
    // ----------------------------------------------------
    const foodItems = await FoodItem.insertMany([
      { name: "Carrot", category: "Vegetables", defaultExpirationDays: 10 },
      { name: "Milk", category: "Dairy", defaultExpirationDays: 5 },
      { name: "Apple", category: "Fruits", defaultExpirationDays: 14 },
      { name: "Rice", category: "Grains", defaultExpirationDays: 180 },
      { name: "Chicken", category: "Protein", defaultExpirationDays: 7 },
    ]);
    console.log("Food items seeded");

    // ----------------------------------------------------
    // 2) INVENTORY SEED
    // ----------------------------------------------------
    const inventory = await Inventory.insertMany([
      {
        userId,
        name: "Carrot",
        category: "Vegetables",
        quantity: 5,
        expiresAt: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000), // +4 days
      },
      {
        userId,
        name: "Milk",
        category: "Dairy",
        quantity: 2,
        expiresAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // +2 days
      },
      {
        userId,
        name: "Apple",
        category: "Fruits",
        quantity: 10,
        expiresAt: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // +10 days
      },
    ]);
    console.log("Inventory seeded");

    // ----------------------------------------------------
    // 3) CONSUMPTION LOGS SEED
    // ----------------------------------------------------
    const consumption = await Consumption.insertMany([
      {
        userId,
        itemName: "Carrot",
        category: "Vegetables",
        consumedAt: new Date(),
      },
      {
        userId,
        itemName: "Milk",
        category: "Dairy",
        consumedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
      },
      {
        userId,
        itemName: "Apple",
        category: "Fruits",
        consumedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000), // 6 days ago
      },
    ]);
    console.log("Consumption logs seeded");

    console.log("✔✔ DONE SEEDING ✔✔");

    process.exit();
  } catch (err) {
    console.error("Seed error:", err);
    process.exit(1);
  }
}

seed();

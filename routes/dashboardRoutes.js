import express from "express";
import User from "../models/User.js";
import Waste from "../models/Waste.js";
import Resource from "../models/Resource.js";
import Inventory from "../models/Inventory.js";
import Consumption from "../models/Consumption.js";

const router = express.Router();

router.get("/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // User
    const user = await User.findById(userId).select("budget");

    // Waste
    const wasteItems = await Waste.find({ userId });
    const totalWasteCost = wasteItems.reduce(
      (sum, item) => sum + Number(item.cost || 0),
      0
    );

    // Resources count
    const resourcesCount = await Resource.countDocuments();

    // Consumption Today
    const consumptionTodayItems = await Consumption.find({
      userId,
      date: { $gte: today },
    });

    const consumptionToday = consumptionTodayItems.length;
    const consumptionCostToday = consumptionTodayItems.reduce(
      (sum, item) => sum + Number(item.cost || 0),
      0
    );

    // Inventory Count
    const inventoryItems = await Inventory.find({ userId });

    const inventoryCount = inventoryItems.length;

    // Expiring within 3 days
    const threeDaysLater = new Date();
    threeDaysLater.setDate(threeDaysLater.getDate() + 3);

    const expiringSoonCount = await Inventory.countDocuments({
      userId,
      expiryDate: { $lte: threeDaysLater },
    });

    res.json({
      monthlyBudget: user?.budget || 0,
      totalWasteCost,
      resourcesCount,
      consumptionToday,
      consumptionCostToday,
      inventoryCount,
      expiringSoonCount,
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    res.status(500).json({ error: "Failed to load dashboard data" });
  }
});

export default router;

import express from "express";
import Inventory from "../models/Inventory.js";
import ConsumptionLog from "../models/Consumption.js";
import Resource from "../models/Resource.js";

const router = express.Router();

router.get("/summary/:userId", async (req, res) => {
  const { userId } = req.params;

  try {
    // 1. Inventory summary
    const inventoryItems = await Inventory.find({ userId });
    const totalInventory = inventoryItems.length;

    // 2. Recent logs (last 7)
    const recentLogs = await ConsumptionLog.find({ userId })
      .sort({ consumedAt: -1 })
      .limit(7);
    console.log("Recnt logs", recentLogs);

    // 3. Collect categories eaten recently
    const categoriesLogged = [
      ...new Set(recentLogs.map((log) => log.category)),
    ];
    console.log(categoriesLogged);
    // 4. Recommend resources based on category match
    const recommendedResources = await Resource.find({
      relatedCategory: { $in: categoriesLogged },
    });
    console.log(recommendedResources);

    // 5. Add explanation to each resource
    const recommendations = recommendedResources.map((res) => ({
      ...res._doc,
      explanation: `Recommended because you recently logged ${res.relatedCategory}`,
    }));

    res.json({
      totalInventory,
      recentLogs,
      recommendations,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

export default router;

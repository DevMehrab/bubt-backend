import express from "express";
import Consumption from "../models/Consumption.js";
import Inventory from "../models/Inventory.js";
import FoodItem from "../models/FoodItem.js";

const router = express.Router();

// Helper to get difference in days
const dayDiff = (future, now) =>
  Math.ceil((new Date(future) - new Date(now)) / (1000 * 60 * 60 * 24));

router.get("/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    const today = new Date();
    const last30 = new Date();
    last30.setDate(today.getDate() - 30);

    // -----------------------------------------
    // 1. FETCH DATA
    // -----------------------------------------
    const [logs, inventory, foodItems] = await Promise.all([
      // Consumption logs for past 30 days
      Consumption.find({
        userId,
        consumedAt: { $gte: last30 },
      }),

      // All user's inventory
      Inventory.find({ userId }),

      // Master category list
      FoodItem.find(),
    ]);

    // -----------------------------------------
    // 2. CATEGORY MAPPING
    // -----------------------------------------
    const categoryMap = {};
    foodItems.forEach((item) => {
      categoryMap[item.name.toLowerCase()] = item.category;
    });

    // -----------------------------------------
    // 3. PROCESS LOGS
    // -----------------------------------------

    const weeklyTrends = {
      Mon: 0,
      Tue: 0,
      Wed: 0,
      Thu: 0,
      Fri: 0,
      Sat: 0,
      Sun: 0,
    };

    const categoryStats = {};
    const burnRate = {};
    let totalConsumed = 0;

    logs.forEach((log) => {
      const day = new Date(log.consumedAt).toLocaleDateString("en-US", {
        weekday: "short",
      });

      const name = log.itemName?.toLowerCase() || "";
      const category = log.category || categoryMap[name] || "Other";

      // Update weekly trends
      if (weeklyTrends[day] !== undefined) {
        weeklyTrends[day] += 1;
      }

      // Category count
      categoryStats[category] = (categoryStats[category] || 0) + 1;

      // Burn rate per item
      burnRate[name] = (burnRate[name] || 0) + 1;

      totalConsumed++;
    });

    // Normalize burn rate (avg per day)
    Object.keys(burnRate).forEach((key) => {
      burnRate[key] = Number((burnRate[key] / 30).toFixed(2));
    });

    // -----------------------------------------
    // 4. WASTE PREDICTION
    // -----------------------------------------
    const wastePredictions = [];

    inventory.forEach((item) => {
      if (!item.expiresAt) return;

      const daysLeft = dayDiff(item.expiresAt, today);
      const name = item.name.toLowerCase();
      const dailyRate = burnRate[name] || 0.1; // default if user never consumed this

      const daysNeeded = item.quantity / dailyRate;

      if (daysNeeded > daysLeft && daysLeft > 0) {
        wastePredictions.push({
          item: item.name,
          daysLeft,
          quantity: item.quantity,
          message: `Your ${item.name} may expire in ${daysLeft} days.`,
        });
      }
    });

    // -----------------------------------------
    // 5. HEALTH ALERTS
    // -----------------------------------------
    const alerts = [];

    if ((categoryStats["Vegetables"] || 0) < 5) {
      alerts.push({
        type: "nutrition",
        severity: "medium",
        message: "Low vegetable consumption this month.",
      });
    }

    if ((categoryStats["Fruits"] || 0) < 3) {
      alerts.push({
        type: "nutrition",
        severity: "low",
        message: "Try adding more fruits to your meals.",
      });
    }

    // -----------------------------------------
    // 6. USER SCORE
    // -----------------------------------------
    const wastePenalty = wastePredictions.length * 5;
    const userScore = Math.max(0, 100 - wastePenalty);

    // -----------------------------------------
    // 7. SEND RESPONSE
    // -----------------------------------------
    res.json({
      success: true,
      data: {
        weekly_trends: weeklyTrends,
        category_stats: categoryStats,
        burn_rate: burnRate,
        alerts,
        waste_predictions: wastePredictions,
        user_score: userScore,
      },
    });
  } catch (err) {
    console.error("Analysis error:", err);
    res.status(500).json({
      success: false,
      message: "Error generating analysis",
    });
  }
});

export default router;

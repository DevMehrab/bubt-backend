import express from "express";
import Waste from "../models/Waste.js";

const router = express.Router();

/**
 * GET /api/waste/:userId
 * Fetch all waste logs for a user
 */
router.get("/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    const waste = await Waste.find({ userId }).sort({ createdAt: -1 });

    res.json(waste);
  } catch (err) {
    console.error("Error fetching waste logs:", err);
    res.status(500).json({ error: "Failed to fetch waste logs" });
  }
});

/**
 * POST /api/waste
 * Add a waste log entry
 */
router.post("/", async (req, res) => {
  try {
    const wasteEntry = await Waste.create(req.body);
    res.json(wasteEntry);
  } catch (err) {
    console.error("Error adding waste entry:", err);
    res.status(500).json({ error: "Failed to add waste entry" });
  }
});

export default router;

import express from "express";
import Consumption from "../models/Consumption.js";

const router = express.Router();

// Get consumption history
router.get("/:userId", async (req, res) => {
  const logs = await Consumption.find({ userId: req.params.userId }).sort({
    consumedAt: -1,
  });
  res.json(logs);
});

// Add log
router.post("/", async (req, res) => {
  try {
    const log = await Consumption.create(req.body);
    res.json(log);
  } catch (err) {
    res.status(500).json({ message: "Error logging consumption" });
  }
});

export default router;

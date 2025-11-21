import express from "express";
import User from "../models/User.js";

const router = express.Router();

// Get profile
router.get("/:userId", async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).select("-password");
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Error fetching profile" });
  }
});

// Update profile
router.put("/:userId", async (req, res) => {
  try {
    const { name, budget, dietaryNeeds } = req.body;

    const updated = await User.findByIdAndUpdate(
      req.params.userId,
      { name, budget, dietaryNeeds },
      { new: true }
    ).select("-password");

    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: "Error updating profile" });
  }
});

export default router;

import express from "express";
import Inventory from "../models/Inventory.js";

const router = express.Router();

// Get user inventory
router.get("/:userId", async (req, res) => {
  const items = await Inventory.find({ userId: req.params.userId });
  res.json(items);
});

// Add inventory item
router.post("/", async (req, res) => {
  try {
    const newItem = await Inventory.create(req.body);
    res.json(newItem);
  } catch (err) {
    res.status(500).json({ message: "Error adding item", err });
  }
});

// Delete
router.delete("/:id", async (req, res) => {
  await Inventory.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

export default router;

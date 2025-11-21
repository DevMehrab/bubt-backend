import express from "express";
import Resource from "../models/Resource.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const resources = await Resource.find();
    res.json(resources);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/category/:name", async (req, res) => {
  try {
    const resources = await Resource.find({ category: req.params.name });
    if (!resources || resources.length === 0) {
      return res
        .status(404)
        .json({ message: "No resources found for this category" });
    }
    res.json(resources);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

export default router;

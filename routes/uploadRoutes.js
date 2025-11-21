export const uploadImage = (req, res) => {
  try {
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "No image uploaded" });
    }

    // Generate the URL that the frontend can access
    // Assuming server runs on localhost:5000
    const imageUrl = `/uploads/${req.file.filename}`;

    res.status(200).json({
      success: true,
      message: "Image uploaded successfully",
      data: {
        imageUrl: imageUrl,
        filename: req.file.filename,
      },
    });
  } catch (error) {
    console.error("Upload Error:", error);
    res
      .status(500)
      .json({ success: false, message: "Server Error during upload" });
  }
};

import express from "express";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// POST /api/upload
router.post("/", upload.single("image"), uploadImage);

export default router;

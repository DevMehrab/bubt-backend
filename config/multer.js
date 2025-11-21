const multer = require("multer");
const path = require("path");

// Configure storage for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // In a real app, this would be a secure, persistent location or cloud storage like S3/Cloudinary.
    // We'll use a temporary in-memory storage for this example,
    // as the files are immediately converted to base64 for the Vision API.
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

// Configure multer
const upload = multer({
  storage: multer.memoryStorage(), // Use memory storage to easily get Buffer/Base64 for API
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB file size limit
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png/;
    const mimetype = filetypes.test(file.mimetype);
    const extname = filetypes.test(
      path.extname(file.originalname).toLowerCase()
    );

    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error("Only images (jpeg, jpg, png) are allowed."));
  },
});

module.exports = upload;

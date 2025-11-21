const upload = require("../config/multer");

// Middleware for single image upload
const uploadSingleImage = (req, res, next) => {
  const uploadFunc = upload.single("image");

  uploadFunc(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      // Multer specific errors (e.g., file size limit)
      return res.status(400).json({ error: `Multer Error: ${err.message}` });
    } else if (err) {
      // Custom file filter errors or other errors
      return res.status(400).json({ error: err.message });
    }
    // Everything went fine
    next();
  });
};

module.exports = { uploadSingleImage };

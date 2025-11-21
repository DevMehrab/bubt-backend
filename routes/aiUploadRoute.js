const express = require("express");
const router = express.Router();
const { uploadSingleImage } = require("../middlewares/uploadMiddleware");

const API_KEY = ""; // Placeholder for Canvas environment

// Utility to convert Buffer to Base64 (required for Gemini Vision API)
function bufferToBase64(buffer, mimeType) {
  return `data:${mimeType};base64,${buffer.toString("base64")}`;
}

// Utility to call Gemini API (same as in analysisRoute.js)
async function callGeminiApi(payload) {
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${API_KEY}`;
  const maxRetries = 3;
  let delay = 1000;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        if (response.status === 429 && attempt < maxRetries - 1) {
          console.log(`Rate limit hit. Retrying in ${delay / 1000}s...`);
          await new Promise((resolve) => setTimeout(resolve, delay));
          delay *= 2;
          continue;
        }
        const errorBody = await response.json();
        throw new Error(
          `API call failed with status ${response.status}: ${JSON.stringify(
            errorBody
          )}`
        );
      }
      const result = await response.json();
      const text = result.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) throw new Error("API response text is empty.");
      return text;
    } catch (error) {
      console.error(`Attempt ${attempt + 1} failed: ${error.message}`);
      if (attempt === maxRetries - 1) throw error;
      await new Promise((resolve) => setTimeout(resolve, delay));
      delay *= 2;
    }
  }
}

// --- 3. OCR or Vision-Based Food Input ---
// User uploads an image of a grocery receipt or food packaging.
router.post("/upload-inventory-vision", uploadSingleImage, async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No image file uploaded." });
  }

  const base64Image = bufferToBase64(req.file.buffer, req.file.mimetype);

  const systemPrompt = `You are a Vision-Based Food Input tool. Analyze the provided image of a receipt or food item.
  Extract all food item names, quantities (with units if possible), and any visible expiration or purchase dates.
  If data is partially extracted or uncertain, note it for user confirmation.
  Output the result as a single JSON object (array of items) conforming to the provided schema.`;

  const userQuery =
    "Extract food items, quantity, and dates from this image for inventory entry. Assume today's date is 2025-11-21 if no date is visible.";

  const payload = {
    contents: [
      {
        parts: [
          { text: userQuery },
          {
            inlineData: {
              mimeType: req.file.mimetype,
              data: base64Image.split(",")[1],
            },
          },
        ],
      },
    ],
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: {
        type: "ARRAY",
        items: {
          type: "OBJECT",
          properties: {
            name: { type: "STRING" },
            quantity: { type: "NUMBER" },
            unit: {
              type: "STRING",
              description: "e.g., 'grams', 'count', 'bunch'",
            },
            expirationDate: {
              type: "STRING",
              description: "Format YYYY-MM-DD or 'N/A'",
            },
            needsConfirmation: {
              type: "BOOLEAN",
              description: "True if quantity or date is uncertain.",
            },
          },
        },
      },
    },
  };

  try {
    const jsonText = await callGeminiApi(payload);
    // In a real app, you'd add this to the database
    const extractedItems = JSON.parse(jsonText);
    res.json({
      success: true,
      message: "Data successfully extracted and ready for user confirmation.",
      extractedItems,
    });
  } catch (error) {
    console.error("Vision API Error:", error.message);
    res
      .status(500)
      .json({
        success: false,
        error: "Failed to process image with Vision API.",
      });
  }
});

module.exports = router;

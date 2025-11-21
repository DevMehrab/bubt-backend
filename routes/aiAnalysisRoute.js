const express = require("express");
const router = express.Router();

// Mock Data (Assuming this would come from a database query)
const mockInventory = [
  {
    id: 1,
    name: "Bananas",
    category: "Fruit",
    quantity: 5,
    purchaseDate: "2025-11-18",
  },
  {
    id: 2,
    name: "Chicken Breast",
    category: "Protein",
    quantity: 1,
    purchaseDate: "2025-11-15",
  },
  {
    id: 3,
    name: "Spinach",
    category: "Vegetable",
    quantity: 1,
    purchaseDate: "2025-11-19",
  },
];

const mockConsumption = [
  {
    item: "Apple",
    category: "Fruit",
    grams: 150,
    date: "2025-11-16",
    tags: ["snack"],
  },
  {
    item: "Rice",
    category: "Grain",
    grams: 300,
    date: "2025-11-19",
    tags: ["dinner"],
  },
  {
    item: "Banana",
    category: "Fruit",
    grams: 120,
    date: "2025-11-20",
    tags: ["breakfast"],
  },
  {
    item: "Cookie",
    category: "Snack",
    grams: 50,
    date: "2025-11-21",
    tags: ["dessert"],
  },
  {
    item: "Broccoli",
    category: "Vegetable",
    grams: 100,
    date: "2025-11-17",
    tags: ["dinner"],
  },
  // A pattern of low veggie/high fruit
  {
    item: "Strawberry",
    category: "Fruit",
    grams: 80,
    date: "2025-11-18",
    tags: ["snack"],
  },
  {
    item: "Orange",
    category: "Fruit",
    grams: 180,
    date: "2025-11-20",
    tags: ["snack"],
  },
];

const API_KEY = ""; // Placeholder for Canvas environment

// Utility to call Gemini API with exponential backoff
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

      if (response.status === 429 && attempt < maxRetries - 1) {
        // Retry on rate limit (429)
        console.log(`Rate limit hit. Retrying in ${delay / 1000}s...`);
        await new Promise((resolve) => setTimeout(resolve, delay));
        delay *= 2; // Exponential backoff
        continue;
      }

      if (!response.ok) {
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

// --- 1. AI Consumption Pattern Analyzer (Advanced) ---
router.post("/analyze-consumption", async (req, res) => {
  const userConsumptionData = JSON.stringify(mockConsumption);
  const userInventoryData = JSON.stringify(mockInventory);

  const systemPrompt = `You are a food consumption analyst. Analyze the provided user consumption history and inventory.
  1. Identify weekly consumption trends (e.g., high fruit intake on weekends).
  2. Detect category imbalances (e.g., low veggies, high snacks).
  3. Predict items likely to be wasted in 3-7 days based on inventory date and consumption frequency.
  Output the analysis as a single JSON object conforming to the provided schema. Do not include any text outside the JSON block.`;

  const userQuery = `User Consumption History: ${userConsumptionData}. Current Inventory: ${userInventoryData}.
  Analyze for trends, imbalances, and waste risk.`;

  const payload = {
    contents: [{ parts: [{ text: userQuery }] }],
    systemInstruction: { parts: [{ text: systemPrompt }] },
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: {
        type: "OBJECT",
        properties: {
          weeklyTrends: {
            type: "ARRAY",
            description: "List of weekly patterns found.",
            items: { type: "STRING" },
          },
          imbalances: {
            type: "ARRAY",
            description: "List of detected over/under consumption issues.",
            items: { type: "STRING" },
          },
          wastePrediction: {
            type: "ARRAY",
            description: "Items likely to be wasted in the next 3-7 days.",
            items: {
              type: "OBJECT",
              properties: {
                item: { type: "STRING" },
                reason: { type: "STRING" },
              },
            },
          },
          heatmapData: {
            type: "OBJECT",
            description:
              "Categorized consumption data for heatmap visualization.",
            properties: {
              Fruit: { type: "NUMBER" },
              Vegetable: { type: "NUMBER" },
              Protein: { type: "NUMBER" },
              Grain: { type: "NUMBER" },
              Snack: { type: "NUMBER" },
            },
          },
        },
        required: [
          "weeklyTrends",
          "imbalances",
          "wastePrediction",
          "heatmapData",
        ],
      },
    },
  };

  try {
    const jsonText = await callGeminiApi(payload);
    const analysis = JSON.parse(jsonText);
    res.json({ success: true, analysis });
  } catch (error) {
    console.error("AI Analysis Error:", error.message);
    res
      .status(500)
      .json({
        success: false,
        error: "Failed to generate AI consumption analysis.",
      });
  }
});

// --- 7. SDG Impact Scoring Engine ---
router.post("/calculate-sdg-score", async (req, res) => {
  const userConsumptionData = JSON.stringify(mockConsumption);
  const userInventoryData = JSON.stringify(mockInventory);

  // Dummy Rules: Waste reduction (Inventory age + Consumption balance) contributes 70%, Nutrition balance contributes 30%.
  const systemPrompt = `You are the Personal SDG Scoring Engine. Evaluate the user's progress based on food waste reduction (using inventory age and consumption frequency) and nutrition balance (using consumption categories).
  1. Calculate a 'Personal SDG Score' between 0 and 100.
  2. Generate one actionable next step to boost the score by 10%.
  3. Provide a brief weekly insight.
  Output the result as a single JSON object conforming to the provided schema.`;

  const userQuery = `User Consumption: ${userConsumptionData}. Inventory: ${userInventoryData}. Calculate the SDG Score and insights.`;

  const payload = {
    contents: [{ parts: [{ text: userQuery }] }],
    systemInstruction: { parts: [{ text: systemPrompt }] },
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: {
        type: "OBJECT",
        properties: {
          sdgScore: {
            type: "NUMBER",
            description: "The calculated Personal SDG Score (0-100).",
          },
          weeklyInsight: {
            type: "STRING",
            description: "A brief summary of this week's progress.",
          },
          actionableNextStep: {
            type: "STRING",
            description: "An actionable step to boost the score by 10%.",
          },
        },
        required: ["sdgScore", "weeklyInsight", "actionableNextStep"],
      },
    },
  };

  try {
    const jsonText = await callGeminiApi(payload);
    const result = JSON.parse(jsonText);
    res.json({ success: true, scoreData: result });
  } catch (error) {
    console.error("SDG Scoring Error:", error.message);
    res
      .status(500)
      .json({ success: false, error: "Failed to calculate SDG score." });
  }
});

module.exports = router;

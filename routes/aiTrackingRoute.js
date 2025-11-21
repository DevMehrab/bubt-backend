const express = require("express");
const router = express.Router();

// Mock Data
const mockInventory = [
  {
    id: 1,
    name: "Bananas",
    category: "Fruit",
    quantity: 5,
    expiration: "2025-11-25",
    unit: "count",
    cost: 0.5,
  },
  {
    id: 2,
    name: "Chicken Breast",
    category: "Protein",
    quantity: 1000,
    expiration: "2025-11-23",
    unit: "grams",
    cost: 8.0,
  },
  {
    id: 3,
    name: "Spinach",
    category: "Vegetable",
    quantity: 1,
    expiration: "2025-11-26",
    unit: "bunch",
    cost: 2.0,
  },
  {
    id: 4,
    name: "Pasta",
    category: "Grain",
    quantity: 500,
    expiration: "2026-05-10",
    unit: "grams",
    cost: 1.5,
  },
];

const mockBudget = 30; // USD
const mockNutrientRules =
  "Minimum 150g Protein, 400g Vegetables, and 3 servings of Fruit per week.";

const API_KEY = ""; // Placeholder for Canvas environment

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

// --- 2. AI Meal Optimization Engine ---
router.post("/optimize-meal-plan", async (req, res) => {
  const inventoryData = JSON.stringify(mockInventory);
  const budget = mockBudget;
  const nutrientRules = mockNutrientRules;

  const systemPrompt = `You are a Meal Optimization Engine. Your goal is to create a 7-day meal plan (Breakfast, Lunch, Dinner) based on the user's current inventory.
  Prioritize using inventory items, especially those expiring soon (look at expiration dates).
  The plan MUST fit within the \$${budget} weekly budget (for items purchased outside of inventory).
  The plan must meet these nutrition rules: ${nutrientRules}.
  Provide a detailed plan and a calculated shopping list. Output a single JSON object.`;

  const userQuery = `Current Inventory: ${inventoryData}. Weekly Budget for new items: \$${budget}. Generate a 7-day optimized meal plan and shopping list.`;

  const payload = {
    contents: [{ parts: [{ text: userQuery }] }],
    systemInstruction: { parts: [{ text: systemPrompt }] },
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: {
        type: "OBJECT",
        properties: {
          mealPlan: {
            type: "ARRAY",
            description: "7-day meal plan.",
            items: {
              type: "OBJECT",
              properties: {
                day: { type: "STRING" },
                breakfast: { type: "STRING" },
                lunch: { type: "STRING" },
                dinner: { type: "STRING" },
              },
            },
          },
          shoppingList: {
            type: "ARRAY",
            description: "List of items to buy (not in inventory).",
            items: {
              type: "OBJECT",
              properties: {
                item: { type: "STRING" },
                quantity: { type: "STRING" },
                estimatedCost: { type: "NUMBER" },
              },
            },
          },
          budgetSummary: {
            type: "STRING",
            description: "Summary of budget usage and inventory utilization.",
          },
        },
        required: ["mealPlan", "shoppingList", "budgetSummary"],
      },
    },
  };

  try {
    const jsonText = await callGeminiApi(payload);
    const optimizationResult = JSON.parse(jsonText);
    res.json({ success: true, optimizationResult });
  } catch (error) {
    console.error("Meal Optimization Error:", error.message);
    res
      .status(500)
      .json({
        success: false,
        error: "Failed to generate optimized meal plan.",
      });
  }
});

// --- 4. AI Expiration Risk Prediction ---
router.post("/predict-expiry-risk", async (req, res) => {
  const inventoryData = JSON.stringify(mockInventory);

  const systemPrompt = `You are an Expiration Risk Predictor. Based on the inventory (including expiration date) and a mock consumption pattern of high fruit consumption, predict the risk level (Low, Medium, High) for each item in the inventory.
    Also, suggest a consumption priority (1 being highest). Prioritize items based on expiration date, then risk level. Output the result as a single JSON object.`;

  const userQuery = `Inventory: ${inventoryData}. Mock consumption pattern: High fruit, low meat. Predict risk and assign priority.`;

  const payload = {
    contents: [{ parts: [{ text: userQuery }] }],
    systemInstruction: { parts: [{ text: systemPrompt }] },
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: {
        type: "OBJECT",
        properties: {
          riskAnalysis: {
            type: "ARRAY",
            description: "Risk and priority for each inventory item.",
            items: {
              type: "OBJECT",
              properties: {
                id: { type: "NUMBER" },
                item: { type: "STRING" },
                riskLevel: { type: "STRING", enum: ["Low", "Medium", "High"] },
                consumptionPriority: { type: "NUMBER" },
                reason: { type: "STRING" },
              },
            },
          },
        },
        required: ["riskAnalysis"],
      },
    },
  };

  try {
    const jsonText = await callGeminiApi(payload);
    const prediction = JSON.parse(jsonText);
    res.json({ success: true, prediction });
  } catch (error) {
    console.error("Expiration Risk Error:", error.message);
    res
      .status(500)
      .json({ success: false, error: "Failed to predict expiration risk." });
  }
});

module.exports = router;

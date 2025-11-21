const express = require("express");
const router = express.Router();

const API_KEY = ""; // Placeholder for Canvas environment

// In-memory session store for chat history (rudimentary memory)
const chatSessions = {};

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

// --- 6. NourishBot – Multi-Capability Chatbot ---
router.post("/nourishbot-chat", async (req, res) => {
  const { userId, message } = req.body;

  if (!userId || !message) {
    return res.status(400).json({ error: "userId and message are required." });
  }

  // Initialize or retrieve chat history for contextual memory
  if (!chatSessions[userId]) {
    chatSessions[userId] = [];
  }

  // Add the new user message to the history
  chatSessions[userId].push({ role: "user", parts: [{ text: message }] });

  // Use a system instruction to define the bot's persona and capabilities
  const systemPrompt = `You are NourishBot, a helpful, friendly assistant specialized in:
  - Food waste reduction advice
  - Nutrition balancing tips
  - Budget meal planning
  - Creative ideas for transforming leftovers
  - Guidance on local food sharing
  - Explanations of environmental impacts related to food.
  Keep your answers concise, encouraging, and highly relevant to the user's food life.`;

  const payload = {
    contents: chatSessions[userId], // Send the entire history for context
    systemInstruction: { parts: [{ text: systemPrompt }] },
  };

  try {
    const botResponseText = await callGeminiApi(payload);

    // Add the bot's response to the history for future context
    chatSessions[userId].push({
      role: "model",
      parts: [{ text: botResponseText }],
    });

    // Simple memory cleanup (keep last 10 turns)
    if (chatSessions[userId].length > 10) {
      chatSessions[userId] = chatSessions[userId].slice(-10);
    }

    res.json({ success: true, response: botResponseText });
  } catch (error) {
    console.error("NourishBot Chat Error:", error.message);
    res
      .status(500)
      .json({ success: false, error: "NourishBot failed to respond." });
  }
});

module.exports = router;

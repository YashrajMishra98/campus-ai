const axios = require("axios");

// Use GEMINI_API_KEY (or GEN_API_KEY) and GEMINI_MODEL to call
// Google's Generative Language (Gemini) REST endpoint.
const API_KEY = process.env.GEMINI_API_KEY || process.env.GEN_API_KEY;
const configuredModel = (process.env.GEMINI_MODEL || process.env.GEN_MODEL || "")
  .trim()
  .replace(/^models\//, "");

// The retired PaLM Text Bison models cannot be used with generateContent.
// Fall back safely when an old value is still present in a deployment service.
const MODEL = /^text-bison(?:-|$)/i.test(configuredModel)
  ? "gemini-2.5-flash"
  : configuredModel || "gemini-2.5-flash";

console.log(`Gemini model: ${MODEL}`);

if (!API_KEY) {
  console.warn(
    "No GEMINI_API_KEY found in environment; AI requests will fail.",
  );
}

/**
 * Send a single-turn prompt to Gemini (Generative Language API) and return plain text.
 * Kept function name `askClaude` for compatibility with existing routes.
 * @param {string} system - system prompt describing the assistant's role
 * @param {string} userPrompt - the user's message/content
 * @param {number} maxTokens
 */
async function askClaude(system, userPrompt, maxTokens = 2000) {
  if (!API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured on the server.");
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

  const body = {
    systemInstruction: { parts: [{ text: system }] },
    contents: [{ role: "user", parts: [{ text: userPrompt }] }],
    generationConfig: {
      maxOutputTokens: Math.min(maxTokens, 8192),
      temperature: 0.2,
    },
  };

  const resp = await axios.post(url, body, {
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": API_KEY,
    },
  });

  const text = resp.data?.candidates?.[0]?.content?.parts
    ?.map((part) => part.text || "")
    .join("")
    .trim();

  if (!text) {
    throw new Error("Gemini returned no analysis content.");
  }

  return text;
}

module.exports = { askClaude, MODEL };

// src/api/gemini.js
import Constants from "expo-constants";
import * as SecureStore from "expo-secure-store";

/**
 * Fetch a set of questions for a given category.
 * Each question includes exactly `optionCount` answer choices (default 4).
 * Returns an array of objects: { question: string, options: string[] }
 */
export const fetchQuestions = async (category, count = 10, optionCount = 4) => {
  // Prefer a stored key; fallback to the value injected by app.config.js
  const storedKey = await SecureStore.getItemAsync("GEMINI_API_KEY");
  const apiKey = storedKey ?? Constants.manifest?.extra?.geminiApiKey;

  if (!apiKey) {
    console.warn("⚠️ Gemini API key is missing – request will fail.");
    return []; // safe empty result
  }

  const explicit = ["deep", "spicy"].includes(category.toLowerCase());

  const prompt = `Generate ${count} ${explicit ? "explicit sexual" : category} questions. For each question provide exactly ${optionCount} short answer options. Return a JSON array where each element is {"question": string, "options": [${Array.from(
    { length: optionCount },
    (_, i) => `"Option${i + 1}"`
  ).join(", ")}].`;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    }
  );

  const data = await response.json();
  try {
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return JSON.parse(text);
  } catch (e) {
    console.warn("Gemini parsing failed – using fallback data");
    const fallback = {
      Deep: Array.from({ length: count }, (_, i) => ({
        question: `Deep question ${i + 1}?`,
        options: ["Both", "Giving", "Receiving", "Neither"],
      })),
      Spicy: Array.from({ length: count }, (_, i) => ({
        question: `Spicy question ${i + 1}?`,
        options: ["Option A", "Option B", "Option C", "Option D"],
      })),
    };
    return fallback[category] || Array.from({ length: count }, (_, i) => ({
      question: `${category} question ${i + 1}?`,
      options: ["Option A", "Option B", "Option C", "Option D"],
    }));
  }
};

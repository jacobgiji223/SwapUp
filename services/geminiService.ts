import { GoogleGenAI, Type } from "@google/genai";

export interface AISkillSuggestion {
  description: string;
  categories: string[];
  creditsPerHour: number;
}

// Lazily initialize the Google GenAI client to prevent crashing the app
// on load if `process.env` is not available in the browser context.
let ai: GoogleGenAI | null = null;
const getAiClient = () => {
    if (!ai) {
        // This adheres to the guideline of using process.env.API_KEY directly.
        // The error will now happen on-demand when using the AI feature, not on app load.
        ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
    }
    return ai;
};

const model = "gemini-2.5-flash";

export const getAISkillSuggestion = async (skillName: string): Promise<AISkillSuggestion | null> => {
  // FIX: Redundant API key check removed as its presence is assumed by the guidelines.
  const prompt = `You are an assistant for a skill-sharing platform called SkillSwap. A user wants to offer a skill. Your task is to help them flesh out the details. The user has entered the skill name: "${skillName}".

  Based on this skill name, provide the following in a JSON object:
  1.  "description": A concise, one-sentence description of what someone would learn.
  2.  "categories": An array of 2-3 relevant categories from this list: [Technology, Arts & Crafts, Music, Cooking, Wellness, Professional, Sports, Languages, Home & Garden, Other].
  3.  "creditsPerHour": An estimated number of "credits" this skill is worth per hour of teaching. 1 credit equals 15 minutes of effort. A simple skill might be 2-3 credits, while a complex, professional skill could be 8 or more. Provide an integer.

  Analyze the skill and provide a reasonable and helpful response.
  `;

  try {
    const client = getAiClient();
    const response = await client.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            description: {
              type: Type.STRING,
              description: "A concise, one-sentence description of what someone would learn."
            },
            categories: {
              type: Type.ARRAY,
              items: {
                type: Type.STRING,
              },
              description: "An array of 2-3 relevant categories for the skill."
            },
            creditsPerHour: {
              type: Type.INTEGER,
              description: "An estimated number of 'credits' this skill is worth per hour of teaching."
            },
          },
          // FIX: The 'required' property is not supported in the Gemini API responseSchema.
        },
      },
    });

    const jsonText = response.text.trim();
    const suggestion = JSON.parse(jsonText) as AISkillSuggestion;
    return suggestion;

  } catch (error) {
    console.error("Error fetching AI skill suggestion:", error);
    alert("Could not get AI suggestion. Please ensure the API key is correctly configured in your environment.");
    return null;
  }
};

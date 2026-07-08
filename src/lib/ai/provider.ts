import OpenAI from "openai";
import { GoogleGenAI } from "@google/genai";

export type AIProvider = "openai" | "gemini";

export const AI_PROVIDER = (process.env.AI_PROVIDER || "gemini") as AIProvider;

export const OPENAI_MODEL = "gpt-5";
export const GEMINI_MODEL = "gemini-2.5-flash";

let openaiClient: OpenAI | null = null;
let geminiClient: GoogleGenAI | null = null;

export function getOpenAIClient() {
  if (openaiClient) return openaiClient;

  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is missing.");
  }

  openaiClient = new OpenAI({ apiKey });
  return openaiClient;
}

export function getGeminiClient() {
  if (geminiClient) return geminiClient;

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing.");
  }

  geminiClient = new GoogleGenAI({ apiKey });
  return geminiClient;
}

export async function generateAIText(prompt: string) {
  if (AI_PROVIDER === "openai") {
    const client = getOpenAIClient();

    const response = await client.responses.create({
      model: OPENAI_MODEL,
      input: prompt,
    });

    return response.output_text;
  }

  const client = getGeminiClient();

  const response = await client.models.generateContent({
    model: GEMINI_MODEL,
    contents: prompt,
  });

  const text = response.text;

  if (!text) {
    throw new Error("Gemini returned empty response.");
  }

  return text;
}
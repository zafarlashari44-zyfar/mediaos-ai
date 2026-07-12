import OpenAI from "openai";
import { GoogleGenAI } from "@google/genai";

export type AIProvider = "openai" | "gemini" | "xai";

export const AI_PROVIDER = (
  process.env.AI_PROVIDER || "gemini"
) as AIProvider;

export const OPENAI_MODEL =
  process.env.OPENAI_MODEL || "gpt-5";

export const GEMINI_MODEL =
  process.env.GEMINI_MODEL || "gemini-2.5-flash";

export const XAI_MODEL =
  process.env.XAI_MODEL || "grok-4.5";

let openaiClient: OpenAI | null = null;
let geminiClient: GoogleGenAI | null = null;
let xaiClient: OpenAI | null = null;

export function getOpenAIClient(): OpenAI {
  if (openaiClient) {
    return openaiClient;
  }

  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error(
      "OPENAI_API_KEY is missing from .env.local."
    );
  }

  openaiClient = new OpenAI({
    apiKey,
  });

  return openaiClient;
}

export function getGeminiClient(): GoogleGenAI {
  if (geminiClient) {
    return geminiClient;
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is missing from .env.local."
    );
  }

  geminiClient = new GoogleGenAI({
    apiKey,
  });

  return geminiClient;
}

export function getXAIClient(): OpenAI {
  if (xaiClient) {
    return xaiClient;
  }

  const apiKey = process.env.XAI_API_KEY;

  if (!apiKey) {
    throw new Error(
      "XAI_API_KEY is missing from .env.local."
    );
  }

  xaiClient = new OpenAI({
    apiKey,
    baseURL: "https://api.x.ai/v1",
  });

  return xaiClient;
}

async function generateWithOpenAI(
  prompt: string
): Promise<string> {
  const client = getOpenAIClient();

  const response = await client.responses.create({
    model: OPENAI_MODEL,
    input: prompt,
  });

  const text = response.output_text?.trim();

  if (!text) {
    throw new Error("OpenAI returned an empty response.");
  }

  return text;
}

async function generateWithGemini(
  prompt: string
): Promise<string> {
  const client = getGeminiClient();

  const response = await client.models.generateContent({
    model: GEMINI_MODEL,
    contents: prompt,
  });

  const text = response.text?.trim();

  if (!text) {
    throw new Error("Gemini returned an empty response.");
  }

  return text;
}

async function generateWithXAI(
  prompt: string
): Promise<string> {
  const client = getXAIClient();

  const response = await client.responses.create({
    model: XAI_MODEL,
    input: prompt,
  });

  const text = response.output_text?.trim();

  if (!text) {
    throw new Error("Grok returned an empty response.");
  }

  return text;
}

export async function generateAIText(
  prompt: string
): Promise<string> {
  if (!prompt.trim()) {
    throw new Error("AI prompt cannot be empty.");
  }

  try {
    switch (AI_PROVIDER) {
      case "openai":
        return await generateWithOpenAI(prompt);

      case "gemini":
        return await generateWithGemini(prompt);

      case "xai":
        return await generateWithXAI(prompt);

      default:
        throw new Error(
          `Unsupported AI provider: ${AI_PROVIDER}`
        );
    }
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Unknown AI provider error.";

    console.error(
      `AI generation failed using ${AI_PROVIDER}:`,
      error
    );

    throw new Error(
      `${AI_PROVIDER.toUpperCase()} generation failed: ${message}`
    );
  }
}
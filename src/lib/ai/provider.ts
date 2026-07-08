import OpenAI from "openai";

let client: OpenAI | null = null;

export function getAIClient() {
  if (client) return client;

  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is missing.");
  }

  client = new OpenAI({ apiKey });
  return client;
}

export const AI_MODEL = "gpt-5";
import { parseAIJson } from "../parser";
import { researchPrompt } from "../prompts/research";
import { generateAIText } from "../provider";
import type { ResearchResult } from "../types";

export async function researchWorker(
  title: string,
  niche: string,
  platform: string
): Promise<ResearchResult> {
  if (!title.trim()) {
    throw new Error("Research title is required.");
  }

  const prompt = researchPrompt(
    title.trim(),
    niche.trim() || "General",
    platform.trim() || "YouTube"
  );

  const responseText = await generateAIText(prompt);

  return parseAIJson<ResearchResult>(responseText);
}
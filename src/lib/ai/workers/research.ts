import { parseAIJson } from "../parser";
import { researchPrompt } from "../prompts/research";
import { generateAIText } from "../provider";
import { ResearchResult } from "../types";

export async function researchWorker(
  title: string,
  niche: string,
  platform: string
): Promise<ResearchResult> {
  const text = await generateAIText(researchPrompt(title, niche, platform));
  return parseAIJson<ResearchResult>(text);
}
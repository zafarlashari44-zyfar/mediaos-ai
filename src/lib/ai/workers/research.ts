import { getAIClient, AI_MODEL } from "../provider";
import { parseAIJson } from "../parser";
import { researchPrompt } from "../prompts/research";
import { ResearchResult } from "../types";

export async function researchWorker(
  title: string,
  niche: string,
  platform: string
): Promise<ResearchResult> {
  const client = getAIClient();

  const response = await client.responses.create({
    model: AI_MODEL,
    input: researchPrompt(title, niche, platform),
  });

  return parseAIJson<ResearchResult>(response.output_text);
}
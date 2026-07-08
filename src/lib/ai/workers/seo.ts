import { getAIClient, AI_MODEL } from "../provider";
import { parseAIJson } from "../parser";
import { seoPrompt } from "../prompts/seo";
import { SEOResult } from "../types";

export async function seoWorker(
  title: string,
  niche: string,
  platform: string,
  script: string
): Promise<SEOResult> {
  const client = getAIClient();

  const response = await client.responses.create({
    model: AI_MODEL,
    input: seoPrompt(title, niche, platform, script),
  });

  return parseAIJson<SEOResult>(response.output_text);
}
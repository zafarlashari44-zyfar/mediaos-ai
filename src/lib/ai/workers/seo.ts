import { parseAIJson } from "../parser";
import { seoPrompt } from "../prompts/seo";
import { generateAIText } from "../provider";
import { SEOResult } from "../types";

export async function seoWorker(
  title: string,
  niche: string,
  platform: string,
  script: string
): Promise<SEOResult> {
  const text = await generateAIText(seoPrompt(title, niche, platform, script));
  return parseAIJson<SEOResult>(text);
}
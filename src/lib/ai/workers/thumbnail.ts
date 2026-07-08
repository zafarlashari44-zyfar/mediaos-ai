import { parseAIJson } from "../parser";
import { thumbnailPrompt } from "../prompts/thumbnail";
import { generateAIText } from "../provider";
import { ThumbnailResult } from "../types";

export async function thumbnailWorker(
  title: string,
  niche: string,
  script: string
): Promise<ThumbnailResult> {
  const text = await generateAIText(thumbnailPrompt(title, niche, script));
  return parseAIJson<ThumbnailResult>(text);
}
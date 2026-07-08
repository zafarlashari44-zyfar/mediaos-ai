import { getAIClient, AI_MODEL } from "../provider";
import { parseAIJson } from "../parser";
import { thumbnailPrompt } from "../prompts/thumbnail";
import { ThumbnailResult } from "../types";

export async function thumbnailWorker(
  title: string,
  niche: string,
  script: string
): Promise<ThumbnailResult> {
  const client = getAIClient();

  const response = await client.responses.create({
    model: AI_MODEL,
    input: thumbnailPrompt(title, niche, script),
  });

  return parseAIJson<ThumbnailResult>(response.output_text);
}
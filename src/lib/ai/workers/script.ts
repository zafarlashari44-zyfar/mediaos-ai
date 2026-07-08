import { getAIClient, AI_MODEL } from "../provider";
import { parseAIJson } from "../parser";
import { scriptPrompt } from "../prompts/script";
import { ScriptResult } from "../types";

export async function scriptWorker(
  title: string,
  niche: string,
  platform: string,
  research: string
): Promise<ScriptResult> {
  const client = getAIClient();

  const response = await client.responses.create({
    model: AI_MODEL,
    input: scriptPrompt(title, niche, platform, research),
  });

  return parseAIJson<ScriptResult>(response.output_text);
}
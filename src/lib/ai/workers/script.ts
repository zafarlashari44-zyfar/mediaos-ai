import { parseAIJson } from "../parser";
import { scriptPrompt } from "../prompts/script";
import { generateAIText } from "../provider";
import { ScriptResult } from "../types";

export async function scriptWorker(
  title: string,
  niche: string,
  platform: string,
  research: string
): Promise<ScriptResult> {
  const text = await generateAIText(
    scriptPrompt(title, niche, platform, research)
  );

  return parseAIJson<ScriptResult>(text);
}
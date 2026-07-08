@
import { parseAIJson } from "../parser";
import { videoPrompt } from "../prompts/video";
import { generateAIText } from "../provider";
import { VideoResult } from "../types";

export async function videoWorker(
  title: string,
  niche: string,
  platform: string,
  script: string
): Promise<VideoResult> {
  const text = await generateAIText(videoPrompt(title, niche, platform, script));
  return parseAIJson<VideoResult>(text);
}
'@ | Set-Content -Encoding UTF8 .\src\lib\ai\workers\video.ts
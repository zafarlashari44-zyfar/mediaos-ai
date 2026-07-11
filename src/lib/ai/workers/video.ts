import { parseAIJson } from "../parser";
import { videoPrompt } from "../prompts/video";
import { generateAIText } from "../provider";

export type VideoResult = {
  concept: string;
  shotList: string[];
  voiceTiming: string[];
  brollIdeas: string[];
  editingNotes: string;
  musicStyle: string;
};

function cleanString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function cleanStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

export async function videoWorker(
  title: string,
  niche: string,
  platform: string,
  script: string
): Promise<VideoResult> {
  const cleanTitle = title.trim();
  const cleanScript = script.trim();

  if (!cleanTitle) {
    throw new Error("Video title is required.");
  }

  if (!cleanScript) {
    throw new Error("A completed script is required.");
  }

  const responseText = await generateAIText(
    videoPrompt(
      cleanTitle,
      niche.trim() || "General",
      platform.trim() || "Social media",
      cleanScript
    )
  );

  const parsed = parseAIJson<Partial<VideoResult>>(responseText);

  return {
    concept: cleanString(parsed.concept),
    shotList: cleanStringArray(parsed.shotList),
    voiceTiming: cleanStringArray(parsed.voiceTiming),
    brollIdeas: cleanStringArray(parsed.brollIdeas),
    editingNotes: cleanString(parsed.editingNotes),
    musicStyle: cleanString(parsed.musicStyle),
  };
}
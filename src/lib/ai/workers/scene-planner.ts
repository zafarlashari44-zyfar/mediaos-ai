import { parseAIJson } from "../parser";
import { generateAIText } from "../provider";
import { scenePlannerPrompt } from "../prompts/scene-planner";
import type { PlannedScene, ScenePlan } from "../scene-types";

function validateScene(scene: unknown, index: number): PlannedScene {
  if (!scene || typeof scene !== "object") {
    throw new Error(`Scene ${index + 1} is invalid.`);
  }

  const value = scene as Partial<PlannedScene>;

  if (!value.narration?.trim()) {
    throw new Error(`Scene ${index + 1} has no narration.`);
  }

  if (!value.imagePrompt?.trim()) {
    throw new Error(`Scene ${index + 1} has no image prompt.`);
  }

  const duration = Number(value.durationSeconds);

  return {
    id: index + 1,
    durationSeconds:
      Number.isFinite(duration) && duration > 0
        ? Math.min(Math.max(Math.round(duration), 2), 15)
        : 5,
    narration: value.narration.trim(),
    imagePrompt: value.imagePrompt.trim(),
    caption: value.caption?.trim() || value.narration.trim(),
    cameraMovement: value.cameraMovement?.trim() || "slow zoom in",
    transition: value.transition?.trim() || "cut",
  };
}

export async function scenePlannerWorker(input: {
  title: string;
  niche: string;
  platform: string;
  script: string;
}): Promise<ScenePlan> {
  const title = input.title.trim();
  const script = input.script.trim();

  if (!title) {
    throw new Error("Title is required.");
  }

  if (!script) {
    throw new Error("A completed script is required.");
  }

  if (script.length > 20_000) {
    throw new Error("Script is too long. Maximum length is 20,000 characters.");
  }

  const responseText = await generateAIText(
    scenePlannerPrompt({
      title,
      niche: input.niche.trim() || "General",
      platform: input.platform.trim() || "YouTube Shorts",
      script,
    })
  );

  const parsed = parseAIJson<Partial<ScenePlan>>(responseText);

  if (!Array.isArray(parsed.scenes) || parsed.scenes.length === 0) {
    throw new Error("Scene Planner returned no valid scenes.");
  }

  if (parsed.scenes.length > 100) {
    throw new Error("Scene Planner returned too many scenes.");
  }

  const scenes = parsed.scenes.map(validateScene);

  return {
    title: parsed.title?.trim() || title,
    totalDurationSeconds: scenes.reduce(
      (total, scene) => total + scene.durationSeconds,
      0
    ),
    scenes,
  };
}
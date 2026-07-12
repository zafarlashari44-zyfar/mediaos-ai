import { parseAIJson } from "../parser";
import { scriptPrompt } from "../prompts/script";
import { generateAIText } from "../provider";
import type { ScriptResult } from "../types";

type RawScriptResult = {
  hook?: unknown;
  script?: unknown;
  cta?: unknown;
  full_script?: unknown;
  voiceover_script?: unknown;
  call_to_action?: unknown;
  callToAction?: unknown;
};

function getText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export async function scriptWorker(
  title: string,
  niche: string,
  platform: string,
  research: string
): Promise<ScriptResult> {
  if (!title.trim()) {
    throw new Error("Script title is required.");
  }

  if (!research.trim()) {
    throw new Error("Research is required before script generation.");
  }

  const responseText = await generateAIText(
    scriptPrompt(
      title.trim(),
      niche.trim() || "General",
      platform.trim() || "YouTube",
      research.trim()
    )
  );

  const raw = parseAIJson<RawScriptResult>(responseText);

  const hook = getText(raw.hook);

  const script =
    getText(raw.script) ||
    getText(raw.full_script) ||
    getText(raw.voiceover_script);

  const cta =
    getText(raw.cta) ||
    getText(raw.call_to_action) ||
    getText(raw.callToAction);

  if (!script) {
    throw new Error("AI returned no usable script text.");
  }

  return {
    hook: hook || "Watch this.",
    script,
    cta: cta || "Follow for more.",
  };
}
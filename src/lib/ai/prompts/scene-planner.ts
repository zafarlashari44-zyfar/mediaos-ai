export function scenePlannerPrompt(input: {
  title: string;
  niche: string;
  platform: string;
  script: string;
}) {
  return `
You are a professional short-form video scene planner.

Convert the supplied script into a structured visual scene plan.

TITLE:
${input.title}

NICHE:
${input.niche}

PLATFORM:
${input.platform}

SCRIPT:
${input.script}

RULES:
- Preserve the original meaning and important facts.
- Split the script into logical scenes.
- Each scene should normally last 3 to 8 seconds.
- Narration must contain the exact words spoken during that scene.
- Image prompts must describe visuals, not text overlays.
- Image prompts must be detailed and suitable for an AI image generator.
- Captions should be concise and readable.
- Camera movement must be simple, such as "slow zoom in", "pan left", or "static".
- Transition must be simple, such as "cut", "crossfade", or "fade to black".
- Do not include Markdown.
- Return valid JSON only.

Return exactly this structure:

{
  "title": "Video title",
  "totalDurationSeconds": 60,
  "scenes": [
    {
      "id": 1,
      "durationSeconds": 6,
      "narration": "Narration spoken in this scene.",
      "imagePrompt": "Detailed visual description for image generation.",
      "caption": "Short caption",
      "cameraMovement": "slow zoom in",
      "transition": "cut"
    }
  ]
}
`;
}

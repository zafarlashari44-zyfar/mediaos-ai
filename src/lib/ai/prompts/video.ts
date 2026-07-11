export function videoPrompt(
  title: string,
  niche: string,
  platform: string,
  script: string
): string {
  return `
You are a professional video production planner.

Create a production plan for the following content.

TITLE:
${title}

NICHE:
${niche}

PLATFORM:
${platform}

SCRIPT:
${script}

Return valid JSON only.

Use exactly this JSON structure:

{
  "concept": "A short description of the overall video concept.",
  "shotList": [
    "Shot 1 description",
    "Shot 2 description"
  ],
  "voiceTiming": [
    "0-5 seconds: narration section",
    "5-10 seconds: narration section"
  ],
  "brollIdeas": [
    "Relevant B-roll idea",
    "Relevant B-roll idea"
  ],
  "editingNotes": "Editing style, pacing, captions and transitions.",
  "musicStyle": "Recommended background music style."
}

Rules:
- Do not return Markdown.
- Do not use code fences.
- Return JSON only.
- All array values must be strings.
- Keep the plan aligned with the supplied script.
- Use short, practical production instructions.
- Adapt the pacing and format to ${platform}.
`;
}
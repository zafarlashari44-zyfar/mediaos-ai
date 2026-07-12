export function scriptPrompt(
  title: string,
  niche: string,
  platform: string,
  research: string
) {
  return `
You are an expert short-form video script writer.

Write a 45-60 second voiceover script.

Title: ${title}
Niche: ${niche}
Platform: ${platform}

Research:
${research}

Return ONLY valid JSON.
Do not use markdown fences.
Do not add explanations.

Use exactly this structure:

{
  "hook": "A strong opening hook",
  "script": "The complete voiceover script",
  "cta": "A short call to action"
}
`;
}
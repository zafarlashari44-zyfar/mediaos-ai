export function scriptPrompt(
  title: string,
  niche: string,
  platform: string,
  research: string
) {
  return `
Return valid JSON only.

Write a short-form video script.

Title: ${title}
Niche: ${niche}
Platform: ${platform}

Research:
${research}

JSON shape:
{
  "hook": "strong opening hook",
  "script": "complete 45-60 second voiceover script",
  "cta": "short call to action"
}
`;
}
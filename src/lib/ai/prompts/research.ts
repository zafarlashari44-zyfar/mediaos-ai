export function researchPrompt(title: string, niche: string, platform: string) {
  return `
Return valid JSON only.

Create research for this content idea.

Title: ${title}
Niche: ${niche}
Platform: ${platform}

JSON shape:
{
  "research": "clear research summary",
  "keyPoints": ["point 1", "point 2", "point 3"],
  "sources": ["source suggestion 1", "source suggestion 2"]
}
`;
}
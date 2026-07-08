export function thumbnailPrompt(title: string, niche: string, script: string) {
  return `
Return valid JSON only.

Create a thumbnail concept for this content.

Title: ${title}
Niche: ${niche}

Script:
${script}

JSON shape:
{
  "title": "short thumbnail text",
  "prompt": "detailed image generation prompt"
}
`;
}
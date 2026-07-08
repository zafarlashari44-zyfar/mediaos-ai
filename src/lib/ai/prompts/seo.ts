export function seoPrompt(title: string, niche: string, platform: string, script: string) {
  return `
Return valid JSON only.

Create SEO metadata for this content.

Title: ${title}
Niche: ${niche}
Platform: ${platform}

Script:
${script}

JSON shape:
{
  "title": "SEO optimized title",
  "description": "SEO optimized description",
  "keywords": ["keyword 1", "keyword 2", "keyword 3"],
  "hashtags": ["#tag1", "#tag2", "#tag3"]
}
`;
}
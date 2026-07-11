import { generateAIText } from "@/lib/ai/provider";

export type TrendIdea = {
  title: string;
  niche: string;
  platform: string;
  score: number;
  notes: string;
};

type TrendIdeasResponse = {
  ideas: TrendIdea[];
};

function extractJson(text: string): string {
  const cleaned = text
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");

  if (firstBrace === -1 || lastBrace === -1) {
    throw new Error("Trend Hunter returned invalid JSON.");
  }

  return cleaned.slice(firstBrace, lastBrace + 1);
}

export async function generateTrendIdeas(input: {
  niche: string;
  platform: string;
}): Promise<TrendIdea[]> {
  const niche = input.niche.trim();
  const platform = input.platform.trim();

  if (!niche) {
    throw new Error("Niche is required.");
  }

  if (!platform) {
    throw new Error("Platform is required.");
  }

  const prompt = `
You are Trend Hunter, an AI content strategist.

Generate exactly 5 strong content ideas for:

Niche: ${niche}
Platform: ${platform}

Requirements:
- Ideas must be specific and clickable.
- Avoid duplicate or vague ideas.
- Score each idea from 0 to 100.
- Higher scores mean stronger viral, search, and audience potential.
- Notes must briefly explain why the idea may perform well.
- Return valid JSON only.
- Do not use Markdown.
- Do not wrap the response in code fences.

Return exactly this structure:

{
  "ideas": [
    {
      "title": "Specific content title",
      "niche": "${niche}",
      "platform": "${platform}",
      "score": 85,
      "notes": "Short explanation of why this idea can perform well."
    }
  ]
}
`;

  const responseText = await generateAIText(prompt);

  let parsed: TrendIdeasResponse;

  try {
    parsed = JSON.parse(extractJson(responseText)) as TrendIdeasResponse;
  } catch {
    throw new Error("Trend Hunter returned malformed JSON.");
  }

  if (!Array.isArray(parsed.ideas)) {
    throw new Error("Trend Hunter response does not contain an ideas array.");
  }

  const ideas = parsed.ideas
    .filter(
      (idea) =>
        typeof idea?.title === "string" &&
        idea.title.trim().length > 0
    )
    .slice(0, 5)
    .map((idea) => ({
      title: idea.title.trim(),
      niche: idea.niche?.trim() || niche,
      platform: idea.platform?.trim() || platform,
      score: Math.max(
        0,
        Math.min(100, Number(idea.score) || 70)
      ),
      notes:
        idea.notes?.trim() ||
        "AI-generated content idea based on the selected niche and platform.",
    }));

  if (ideas.length === 0) {
    throw new Error("Trend Hunter did not return any valid ideas.");
  }

  return ideas;
}
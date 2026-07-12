import { generateAIText } from "../provider";
import { parseAIJson } from "../parser";

export type TrendIdea = {
  title: string;
  score: number;
  audience: string;
  hook: string;
  why_it_will_work: string;
};

export async function trendWorker(
  niche: string,
  platform: string
): Promise<TrendIdea[]> {
  const prompt = `
You are a professional viral content strategist.

Generate exactly 10 viral content ideas.

Niche: ${niche}
Platform: ${platform}

Return ONLY valid JSON.

Format:

[
  {
    "title":"",
    "score":95,
    "audience":"",
    "hook":"",
    "why_it_will_work":""
  }
]
`;

  const response = await generateAIText(prompt);

  return parseAIJson<TrendIdea[]>(response);
}
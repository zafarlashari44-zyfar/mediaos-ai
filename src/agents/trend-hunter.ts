import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export type TrendIdea = {
  title: string;
  niche: string;
  platform: string;
  score: number;
  notes: string;
};

export async function generateTrendIdeas(input: {
  niche: string;
  platform: string;
}): Promise<TrendIdea[]> {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("Missing OPENAI_API_KEY");
  }

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    temperature: 0.8,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content:
          "You are Trend Hunter, an AI worker for a media automation company. Return only valid JSON in this exact shape: { \"ideas\": [...] }",
      },
      {
        role: "user",
        content: `
Generate 5 profitable short-form content ideas.

Niche: ${input.niche}
Platform: ${input.platform}

Return JSON only in this exact format:

{
  "ideas": [
    {
      "title": "idea title",
      "niche": "${input.niche}",
      "platform": "${input.platform}",
      "score": 85,
      "notes": "why this idea can perform well"
    }
  ]
}
        `,
      },
    ],
  });

  const text = response.choices[0]?.message?.content;

  if (!text) {
    throw new Error("No response from AI");
  }

  const parsed = JSON.parse(text) as { ideas: TrendIdea[] };

  if (!Array.isArray(parsed.ideas)) {
    throw new Error("Invalid AI response format");
  }

  return parsed.ideas;
}
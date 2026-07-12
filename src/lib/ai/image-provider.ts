import { getGeminiClient } from "./provider";

const IMAGE_MODEL =
  process.env.GEMINI_IMAGE_MODEL || "gemini-3.1-flash-image";

type GeneratedImage = {
  mimeType: string;
  data: Buffer;
};

export async function generateAIImage(
  prompt: string
): Promise<GeneratedImage> {
  const cleanPrompt = prompt.trim();

  if (!cleanPrompt) {
    throw new Error("Image prompt cannot be empty.");
  }

  const client = getGeminiClient();

  const response = await client.models.generateContent({
    model: IMAGE_MODEL,
    contents: [
      {
        role: "user",
        parts: [
          {
            text: cleanPrompt,
          },
        ],
      },
    ],
    config: {
      responseModalities: ["IMAGE"],
    },
  });

  const candidates = response.candidates ?? [];

  for (const candidate of candidates) {
    const parts = candidate.content?.parts ?? [];

    for (const part of parts) {
      const inlineData = part.inlineData;

      if (!inlineData?.data) {
        continue;
      }

      const mimeType = inlineData.mimeType || "image/png";

      if (!mimeType.startsWith("image/")) {
        continue;
      }

      return {
        mimeType,
        data: Buffer.from(inlineData.data, "base64"),
      };
    }
  }

  throw new Error("Gemini returned no generated image.");
}
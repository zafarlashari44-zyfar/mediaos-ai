export function parseAIJson<T>(value: string): T {
  try {
    return JSON.parse(value) as T;
  } catch {
    const match = value.match(/\{[\s\S]*\}/);

    if (!match) {
      throw new Error("AI response was not valid JSON.");
    }

    return JSON.parse(match[0]) as T;
  }
}
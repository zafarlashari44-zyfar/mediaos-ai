export function parseAIJson<T>(value: string): T {
  const cleaned = value
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const objectStart = cleaned.indexOf("{");
    const objectEnd = cleaned.lastIndexOf("}");

    if (objectStart !== -1 && objectEnd > objectStart) {
      const jsonObject = cleaned.slice(objectStart, objectEnd + 1);

      try {
        return JSON.parse(jsonObject) as T;
      } catch {
        throw new Error(
          `AI returned malformed JSON: ${cleaned.slice(0, 300)}`
        );
      }
    }

    const arrayStart = cleaned.indexOf("[");
    const arrayEnd = cleaned.lastIndexOf("]");

    if (arrayStart !== -1 && arrayEnd > arrayStart) {
      const jsonArray = cleaned.slice(arrayStart, arrayEnd + 1);

      try {
        return JSON.parse(jsonArray) as T;
      } catch {
        throw new Error(
          `AI returned malformed JSON: ${cleaned.slice(0, 300)}`
        );
      }
    }

    throw new Error(
      `AI response did not contain valid JSON: ${cleaned.slice(0, 300)}`
    );
  }
}
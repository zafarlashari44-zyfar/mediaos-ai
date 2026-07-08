import { NextResponse } from "next/server";
import { researchWorker } from "@/lib/ai/workers/research";

export async function POST(req: Request) {
  try {
    const { title, niche, platform } = await req.json();

    if (!title || typeof title !== "string") {
      return NextResponse.json({ error: "Missing title." }, { status: 400 });
    }

    const result = await researchWorker(
      title,
      niche || "General",
      platform || "Social media"
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error("========== AI ERROR ==========");
    console.error(error);

    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unknown server error",
      },
      { status: 500 }
    );
  }
}

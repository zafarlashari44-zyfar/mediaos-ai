
import { NextResponse } from "next/server";
import { researchWorker } from "@/lib/ai/workers/research";

export async function POST(req: Request) {
  try {
    const { title, niche, platform } = await req.json();

    if (!title?.trim()) {
      return NextResponse.json(
        { error: "Title is required." },
        { status: 400 }
      );
    }

    const result = await researchWorker(
      title.trim(),
      niche?.trim() || "General",
      platform?.trim() || "YouTube"
    );

    return NextResponse.json({
      success: true,
      research: result,
    });
  } catch (error) {
    console.error("Research API error:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Research generation failed.",
      },
      { status: 500 }
    );
  }
}

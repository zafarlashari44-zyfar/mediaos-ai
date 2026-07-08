import { NextResponse } from "next/server";
import { thumbnailWorker } from "@/lib/ai/workers/thumbnail";

export async function POST(req: Request) {
  try {
    const { title, niche, script } = await req.json();

    if (!title || typeof title !== "string") {
      return NextResponse.json({ error: "Missing title." }, { status: 400 });
    }

    if (!script || typeof script !== "string") {
      return NextResponse.json({ error: "Missing script." }, { status: 400 });
    }

    const result = await thumbnailWorker(title, niche || "General", script);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Thumbnail API error:", error);
    return NextResponse.json(
      { error: "Thumbnail generation failed." },
      { status: 500 }
    );
  }
}
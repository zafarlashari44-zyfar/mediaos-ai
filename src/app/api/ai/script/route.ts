import { NextResponse } from "next/server";
import { scriptWorker } from "@/lib/ai/workers/script";

export async function POST(req: Request) {
  try {
    const { title, niche, platform, research } = await req.json();

    if (!title || typeof title !== "string") {
      return NextResponse.json({ error: "Missing title." }, { status: 400 });
    }

    if (!research || typeof research !== "string") {
      return NextResponse.json({ error: "Missing research." }, { status: 400 });
    }

    const result = await scriptWorker(
      title,
      niche || "General",
      platform || "Social media",
      research
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error("Script API error:", error);
    return NextResponse.json(
      { error: "Script generation failed." },
      { status: 500 }
    );
  }
}
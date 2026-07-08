import { NextResponse } from "next/server";
import { seoWorker } from "@/lib/ai/workers/seo";

export async function POST(req: Request) {
  try {
    const { title, niche, platform, script } = await req.json();

    if (!title || typeof title !== "string") {
      return NextResponse.json({ error: "Missing title." }, { status: 400 });
    }

    if (!script || typeof script !== "string") {
      return NextResponse.json({ error: "Missing script." }, { status: 400 });
    }

    const result = await seoWorker(
      title,
      niche || "General",
      platform || "Social media",
      script
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error("SEO API error:", error);
    return NextResponse.json(
      { error: "SEO generation failed." },
      { status: 500 }
    );
  }
}
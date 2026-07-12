import { NextResponse } from "next/server";
import { scriptWorker } from "@/lib/ai/workers/script";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const title =
      typeof body.title === "string" ? body.title.trim() : "";

    const niche =
      typeof body.niche === "string"
        ? body.niche.trim()
        : "General";

    const platform =
      typeof body.platform === "string"
        ? body.platform.trim()
        : "YouTube";

    const research =
      typeof body.research === "string"
        ? body.research.trim()
        : "";

    if (!title) {
      return NextResponse.json(
        {
          success: false,
          error: "Title is required.",
        },
        { status: 400 }
      );
    }

    if (!research) {
      return NextResponse.json(
        {
          success: false,
          error: "Research is required.",
        },
        { status: 400 }
      );
    }

    const script = await scriptWorker(
      title,
      niche,
      platform,
      research
    );

    return NextResponse.json({
      success: true,
      script,
    });
  } catch (error) {
    console.error("SCRIPT API FULL ERROR:", error);

    const message =
      error instanceof Error
        ? error.message
        : "Script generation failed.";

    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status: 500 }
    );
  }
}
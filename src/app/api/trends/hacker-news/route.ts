import { NextResponse } from "next/server";
import { getHackerNewsTrends } from "@/lib/trends/hacker-news";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const niche = String(body.niche ?? "").trim();

    if (!niche) {
      return NextResponse.json(
        {
          success: false,
          error: "Niche is required.",
        },
        {
          status: 400,
        }
      );
    }

    const trends = await getHackerNewsTrends({
      query: niche,
      maxResults: 20,
    });

    return NextResponse.json({
      success: true,
      source: "hacker-news",
      count: trends.length,
      trends,
    });
  } catch (error) {
    console.error("Hacker News trends route error:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to retrieve Hacker News trends.",
      },
      {
        status: 500,
      }
    );
  }
}
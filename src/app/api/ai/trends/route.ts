import { NextResponse } from "next/server";
import { generateTrendIdeas } from "@/agents/trend-hunter";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const niche = String(body.niche || "").trim();
    const platform = String(body.platform || "").trim();

    if (!niche || !platform) {
      return NextResponse.json(
        { error: "Niche and platform are required." },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json(
        { error: "User is not authenticated." },
        { status: 401 }
      );
    }

    const ideas = await generateTrendIdeas({
      niche,
      platform,
    });

    const rows = ideas.map((idea) => ({
      user_id: user.id,
      title: idea.title,
      niche: idea.niche,
      platform: idea.platform,
      stage: "idea",
      status: "ai-generated",
      score: idea.score,
      notes: idea.notes,
    }));

    const { data, error } = await supabase
      .from("content_items")
      .insert(rows)
      .select("*");

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      ideas: data,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Something went wrong.";

    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
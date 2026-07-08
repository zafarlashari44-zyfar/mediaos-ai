
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { researchWorker } from "@/lib/ai/workers/research";
import { scriptWorker } from "@/lib/ai/workers/script";
import { thumbnailWorker } from "@/lib/ai/workers/thumbnail";
import { seoWorker } from "@/lib/ai/workers/seo";
import { videoWorker } from "@/lib/ai/workers/video";

export async function POST(req: Request) {
  try {
    const { itemId } = await req.json();

    if (!itemId || typeof itemId !== "string") {
      return NextResponse.json({ error: "Missing itemId." }, { status: 400 });
    }

    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { data: item, error: fetchError } = await supabase
      .from("content_items")
      .select("*")
      .eq("id", itemId)
      .eq("user_id", user.id)
      .single();

    if (fetchError || !item) {
      return NextResponse.json(
        { error: "Content item not found." },
        { status: 404 }
      );
    }

    const title = item.title;
    const niche = item.niche || "General";
    const platform = item.platform || "Social media";

    const research = await researchWorker(title, niche, platform);

    const researchNotes = [
      research.research,
      "",
      "Key Points:",
      ...research.keyPoints.map((point) => `- ${point}`),
      "",
      "Sources:",
      ...research.sources.map((source) => `- ${source}`),
    ].join("\n");

    const script = await scriptWorker(title, niche, platform, researchNotes);

    const finalScript = [
      "HOOK:",
      script.hook,
      "",
      "SCRIPT:",
      script.script,
      "",
      "CTA:",
      script.cta,
    ].join("\n");

    const thumbnail = await thumbnailWorker(title, niche, finalScript);

    const thumbnailPrompt = [
      `TEXT: ${thumbnail.title}`,
      "",
      thumbnail.prompt,
    ].join("\n");

    const seo = await seoWorker(title, niche, platform, finalScript);

    const video = await videoWorker(title, niche, platform, finalScript);

    const videoPromptText = [
      "VIDEO CONCEPT:",
      video.concept,
      "",
      "SHOT LIST:",
      ...video.shotList.map((shot) => `- ${shot}`),
      "",
      "VOICE TIMING:",
      ...video.voiceTiming.map((timing) => `- ${timing}`),
      "",
      "B-ROLL IDEAS:",
      ...video.brollIdeas.map((idea) => `- ${idea}`),
      "",
      "EDITING NOTES:",
      video.editingNotes,
      "",
      "MUSIC STYLE:",
      video.musicStyle,
    ].join("\n");

    const { data: updated, error: updateError } = await supabase
      .from("content_items")
      .update({
        stage: "video",
        status: "video-ready",
        research_notes: researchNotes,
        script: finalScript,
        thumbnail_prompt: thumbnailPrompt,
        seo_title: seo.title,
        seo_description: seo.description,
        seo_keywords: seo.keywords.join(", "),
        hashtags: seo.hashtags.join(" "),
        video_prompt: videoPromptText,
        score: 97,
        updated_at: new Date().toISOString(),
      })
      .eq("id", item.id)
      .eq("user_id", user.id)
      .select("*")
      .single();

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    return NextResponse.json({ item: updated });
  } catch (error) {
    console.error("Generate API error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Full generation failed.",
      },
      { status: 500 }
    );
  }
}
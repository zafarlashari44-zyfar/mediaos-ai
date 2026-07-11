import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { researchWorker } from "@/lib/ai/workers/research";
import { scriptWorker } from "@/lib/ai/workers/script";
import { thumbnailWorker } from "@/lib/ai/workers/thumbnail";
import { seoWorker } from "@/lib/ai/workers/seo";
import { videoWorker } from "@/lib/ai/workers/video";

type GenerateRequestBody = {
  itemId?: unknown;
};

function toStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as GenerateRequestBody;

    const itemId =
      typeof body.itemId === "string"
        ? body.itemId.trim()
        : "";

    if (!itemId) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing itemId.",
        },
        {
          status: 400,
        }
      );
    }

    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        {
          success: false,
          error: "Unauthorized.",
        },
        {
          status: 401,
        }
      );
    }

    const { data: item, error: fetchError } = await supabase
      .from("content_items")
      .select("id, title, niche, platform")
      .eq("id", itemId)
      .eq("user_id", user.id)
      .single();

    if (fetchError || !item) {
      return NextResponse.json(
        {
          success: false,
          error: "Content item not found.",
        },
        {
          status: 404,
        }
      );
    }

    const title =
      typeof item.title === "string"
        ? item.title.trim()
        : "";

    const niche =
      typeof item.niche === "string" && item.niche.trim()
        ? item.niche.trim()
        : "General";

    const platform =
      typeof item.platform === "string" && item.platform.trim()
        ? item.platform.trim()
        : "Social media";

    if (!title) {
      return NextResponse.json(
        {
          success: false,
          error: "Content item has no title.",
        },
        {
          status: 400,
        }
      );
    }

    /*
     * 1. Research
     */
    const research = await researchWorker(
      title,
      niche,
      platform
    );

    const keyPoints = toStringArray(research.keyPoints);
    const sources = toStringArray(research.sources);

    const researchSummary =
      typeof research.research === "string"
        ? research.research.trim()
        : "";

    const researchNotes = [
      researchSummary,
      "",
      "Key Points:",
      ...keyPoints.map((point) => `- ${point}`),
      "",
      "Sources:",
      ...sources.map((source) => `- ${source}`),
    ]
      .filter((line, index, lines) => {
        /*
         * Preserve intentional blank lines but avoid starting
         * the stored text with an empty line.
         */
        return index > 0 || line !== "";
      })
      .join("\n");

    /*
     * 2. Script
     */
    const script = await scriptWorker(
      title,
      niche,
      platform,
      researchNotes
    );

    const finalScript = [
      "HOOK:",
      typeof script.hook === "string"
        ? script.hook.trim()
        : "",
      "",
      "SCRIPT:",
      typeof script.script === "string"
        ? script.script.trim()
        : "",
      "",
      "CTA:",
      typeof script.cta === "string"
        ? script.cta.trim()
        : "",
    ].join("\n");

    /*
     * 3. Thumbnail prompt
     */
    const thumbnail = await thumbnailWorker(
      title,
      niche,
      finalScript
    );

    const thumbnailTitle =
      typeof thumbnail.title === "string" &&
      thumbnail.title.trim()
        ? thumbnail.title.trim()
        : title;

    const thumbnailDescription =
      typeof thumbnail.prompt === "string"
        ? thumbnail.prompt.trim()
        : "";

    const thumbnailPrompt = [
      `TEXT: ${thumbnailTitle}`,
      "",
      thumbnailDescription,
    ].join("\n");

    /*
     * 4. SEO
     */
    const seo = await seoWorker(
      title,
      niche,
      platform,
      finalScript
    );

    const seoKeywords = toStringArray(seo.keywords);
    const seoHashtags = toStringArray(seo.hashtags);

    /*
     * 5. Video production plan
     */
    const video = await videoWorker(
      title,
      niche,
      platform,
      finalScript
    );

    const shotList = toStringArray(video.shotList);
    const voiceTiming = toStringArray(video.voiceTiming);
    const brollIdeas = toStringArray(video.brollIdeas);

    const videoConcept =
      typeof video.concept === "string"
        ? video.concept.trim()
        : "";

    const editingNotes =
      typeof video.editingNotes === "string"
        ? video.editingNotes.trim()
        : "";

    const musicStyle =
      typeof video.musicStyle === "string"
        ? video.musicStyle.trim()
        : "";

    const videoPromptText = [
      "VIDEO CONCEPT:",
      videoConcept,
      "",
      "SHOT LIST:",
      ...shotList.map((shot) => `- ${shot}`),
      "",
      "VOICE TIMING:",
      ...voiceTiming.map((timing) => `- ${timing}`),
      "",
      "B-ROLL IDEAS:",
      ...brollIdeas.map((idea) => `- ${idea}`),
      "",
      "EDITING NOTES:",
      editingNotes,
      "",
      "MUSIC STYLE:",
      musicStyle,
    ].join("\n");

    /*
     * 6. Save final generated content
     */
    const { data: updatedItem, error: updateError } =
      await supabase
        .from("content_items")
        .update({
          stage: "video",
          status: "video-ready",
          research_notes: researchNotes,
          script: finalScript,
          thumbnail_prompt: thumbnailPrompt,
          seo_title:
            typeof seo.title === "string" &&
            seo.title.trim()
              ? seo.title.trim()
              : title,
          seo_description:
            typeof seo.description === "string"
              ? seo.description.trim()
              : "",
          seo_keywords: seoKeywords.join(", "),
          hashtags: seoHashtags.join(" "),
          video_prompt: videoPromptText,
          score: 97,
          updated_at: new Date().toISOString(),
        })
        .eq("id", item.id)
        .eq("user_id", user.id)
        .select("*")
        .single();

    if (updateError) {
      throw new Error(updateError.message);
    }

    return NextResponse.json({
      success: true,
      item: updatedItem,
    });
  } catch (error) {
    console.error("Generate API error:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Full generation failed.",
      },
      {
        status: 500,
      }
    );
  }
}
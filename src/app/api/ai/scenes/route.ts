
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { scenePlannerWorker } from "@/lib/ai/workers/scene-planner";

type SceneRequestBody = {
  itemId?: string;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SceneRequestBody;
    const itemId = body.itemId?.trim();

    if (!itemId) {
      return NextResponse.json(
        {
          success: false,
          error: "Content item ID is required.",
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
          error: "Authentication required.",
        },
        {
          status: 401,
        }
      );
    }

    const { data: item, error: itemError } = await supabase
      .from("content_items")
      .select("id, title, niche, platform, script")
      .eq("id", itemId)
      .eq("user_id", user.id)
      .single();

    if (itemError || !item) {
      return NextResponse.json(
        {
          success: false,
          error: "Content item was not found.",
        },
        {
          status: 404,
        }
      );
    }

    if (!item.script?.trim()) {
      return NextResponse.json(
        {
          success: false,
          error: "Generate a script before creating scenes.",
        },
        {
          status: 400,
        }
      );
    }

    const scenePlan = await scenePlannerWorker({
      title: item.title,
      niche: item.niche || "General",
      platform: item.platform || "YouTube Shorts",
      script: item.script,
    });

    const { data: updatedItem, error: updateError } = await supabase
      .from("content_items")
      .update({
        scene_plan: scenePlan,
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
      scenePlan,
      item: updatedItem,
    });
  } catch (error) {
    console.error("Scene Planner API error:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Scene generation failed.",
      },
      {
        status: 500,
      }
    );
  }
}
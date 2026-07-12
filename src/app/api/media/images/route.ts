import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { generateAIImage } from "@/lib/ai/image-provider";
import type {
  PlannedScene,
  ScenePlan,
} from "@/lib/ai/scene-types";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_SCENES = 100;

type ImageRequestBody = {
  itemId?: unknown;
  sceneId?: unknown;
};

function getFileExtension(mimeType: string): string {
  switch (mimeType.toLowerCase()) {
    case "image/jpeg":
      return "jpg";

    case "image/webp":
      return "webp";

    case "image/png":
    default:
      return "png";
  }
}

function isScenePlan(value: unknown): value is ScenePlan {
  if (!value || typeof value !== "object") {
    return false;
  }

  const plan = value as Partial<ScenePlan>;

  return (
    typeof plan.title === "string" &&
    typeof plan.totalDurationSeconds === "number" &&
    Array.isArray(plan.scenes)
  );
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ImageRequestBody;

    const itemId =
      typeof body.itemId === "string"
        ? body.itemId.trim()
        : "";

    const sceneId = Number(body.sceneId);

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

    if (!Number.isInteger(sceneId) || sceneId < 1) {
      return NextResponse.json(
        {
          success: false,
          error: "A valid scene ID is required.",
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
      .select("id, scene_plan")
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

    if (!isScenePlan(item.scene_plan)) {
      return NextResponse.json(
        {
          success: false,
          error: "Generate a valid scene plan first.",
        },
        {
          status: 400,
        }
      );
    }

    const scenePlan = item.scene_plan;

    if (
      scenePlan.scenes.length === 0 ||
      scenePlan.scenes.length > MAX_SCENES
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "The saved scene plan is invalid.",
        },
        {
          status: 400,
        }
      );
    }

    const scene = scenePlan.scenes.find(
      (currentScene) => currentScene.id === sceneId
    );

    if (!scene) {
      return NextResponse.json(
        {
          success: false,
          error: "Scene was not found.",
        },
        {
          status: 404,
        }
      );
    }

    const imagePrompt = scene.imagePrompt?.trim();

    if (!imagePrompt) {
      return NextResponse.json(
        {
          success: false,
          error: "This scene has no image prompt.",
        },
        {
          status: 400,
        }
      );
    }

    const platformPrompt = [
      imagePrompt,
      "",
      "Create a polished cinematic social-media visual.",
      "Do not include logos, watermarks, captions, UI, or readable text.",
      "Use a vertical 9:16 composition suitable for short-form video.",
    ].join("\n");

    const generatedImage = await generateAIImage(
      platformPrompt
    );

    const extension = getFileExtension(
      generatedImage.mimeType
    );

    const outputDirectory = path.join(
      process.cwd(),
      "public",
      "generated",
      "images",
      item.id
    );

    await mkdir(outputDirectory, {
      recursive: true,
    });

    const outputFilename =
      `scene-${scene.id}-${randomUUID()}.${extension}`;

    const outputPath = path.join(
      outputDirectory,
      outputFilename
    );

    await writeFile(outputPath, generatedImage.data);

    const imageUrl =
      `/generated/images/${item.id}/${outputFilename}`;

    const updatedScenes: PlannedScene[] =
      scenePlan.scenes.map((currentScene) =>
        currentScene.id === scene.id
          ? {
              ...currentScene,
              imageUrl,
            }
          : currentScene
      );

    const updatedScenePlan: ScenePlan = {
      ...scenePlan,
      scenes: updatedScenes,
    };

    const { data: updatedItem, error: updateError } =
      await supabase
        .from("content_items")
        .update({
          scene_plan: updatedScenePlan,
          status: "visuals-in-progress",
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
      imageUrl,
      sceneId: scene.id,
      scenePlan: updatedScenePlan,
      item: updatedItem,
    });
  } catch (error) {
    console.error("Scene image generation error:", error);

    const rawMessage =
      error instanceof Error
        ? error.message
        : "Scene image generation failed.";

    const normalizedMessage = rawMessage.toLowerCase();

    const isQuotaError =
      normalizedMessage.includes("429") ||
      normalizedMessage.includes("resource_exhausted") ||
      normalizedMessage.includes("quota exceeded") ||
      normalizedMessage.includes("current quota");

    return NextResponse.json(
      {
        success: false,
        error: isQuotaError
          ? "Gemini image generation quota is unavailable for this API project. Enable billing or configure another image provider."
          : rawMessage,
      },
      {
        status: isQuotaError ? 429 : 500,
      }
    );
  }
}
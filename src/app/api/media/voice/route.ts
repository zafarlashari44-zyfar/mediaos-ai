import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const execFileAsync = promisify(execFile);

const MAX_TEXT_LENGTH = 10_000;
const PROCESS_TIMEOUT_MS = 180_000;

const ALLOWED_VOICES = new Set([
  "af_heart",
  "af_bella",
  "af_nicole",
  "am_adam",
  "am_michael",
]);

type VoiceRequestBody = {
  itemId?: unknown;
  voice?: unknown;
  speed?: unknown;
};

type StoredScene = {
  narration?: unknown;
};

type StoredScenePlan = {
  scenes?: unknown;
};

function isValidItemId(value: string): boolean {
  return /^[a-zA-Z0-9-]{1,100}$/.test(value);
}

function getVoice(value: unknown): string {
  if (typeof value !== "string") {
    return "af_heart";
  }

  const voice = value.trim();

  if (!ALLOWED_VOICES.has(voice)) {
    throw new Error("Unsupported voice.");
  }

  return voice;
}

function getSpeed(value: unknown): number {
  if (value === undefined) {
    return 1;
  }

  const speed = Number(value);

  if (!Number.isFinite(speed) || speed < 0.8 || speed > 1.2) {
    throw new Error("Voice speed must be between 0.8 and 1.2.");
  }

  return speed;
}

function getNarration(
  script: unknown,
  scenePlan: unknown
): string {
  if (scenePlan && typeof scenePlan === "object") {
    const plan = scenePlan as StoredScenePlan;

    if (Array.isArray(plan.scenes)) {
      const narration = plan.scenes
        .map((scene) => {
          if (!scene || typeof scene !== "object") {
            return "";
          }

          const value = scene as StoredScene;

          return typeof value.narration === "string"
            ? value.narration.trim()
            : "";
        })
        .filter(Boolean)
        .join("\n\n")
        .trim();

      if (narration) {
        return narration;
      }
    }
  }

  return typeof script === "string"
    ? script.trim()
    : "";
}

export async function POST(request: Request) {
  let temporaryInputPath: string | null = null;

  try {
    const body = (await request.json()) as VoiceRequestBody;

    const itemId =
      typeof body.itemId === "string"
        ? body.itemId.trim()
        : "";

    if (!itemId || !isValidItemId(itemId)) {
      return NextResponse.json(
        {
          success: false,
          error: "A valid content item ID is required.",
        },
        {
          status: 400,
        }
      );
    }

    const voice = getVoice(body.voice);
    const speed = getSpeed(body.speed);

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
      .select("id, script, scene_plan")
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

    const narration = getNarration(
      item.script,
      item.scene_plan
    );

    if (!narration) {
      return NextResponse.json(
        {
          success: false,
          error: "Generate a script or scene plan first.",
        },
        {
          status: 400,
        }
      );
    }

    if (narration.length > MAX_TEXT_LENGTH) {
      return NextResponse.json(
        {
          success: false,
          error: `Narration exceeds ${MAX_TEXT_LENGTH} characters.`,
        },
        {
          status: 400,
        }
      );
    }

    const projectRoot = process.cwd();

    const pythonExecutable = path.join(
      projectRoot,
      ".venv-voice",
      "Scripts",
      "python.exe"
    );

    const pythonScript = path.join(
      projectRoot,
      "voice-engine",
      "generate_voice.py"
    );

    await Promise.all([
      stat(pythonExecutable),
      stat(pythonScript),
    ]);

    const outputDirectory = path.join(
      projectRoot,
      "public",
      "generated",
      "voice"
    );

    await mkdir(outputDirectory, {
      recursive: true,
    });

    const fileId = randomUUID();
    const outputFilename = `${fileId}.wav`;

    const outputPath = path.join(
      outputDirectory,
      outputFilename
    );

    temporaryInputPath = path.join(
      tmpdir(),
      `mediaos-voice-${randomUUID()}.txt`
    );

    await writeFile(
      temporaryInputPath,
      narration,
      {
        encoding: "utf8",
        flag: "wx",
      }
    );

    await execFileAsync(
      pythonExecutable,
      [
        pythonScript,
        "--input-file",
        temporaryInputPath,
        "--output",
        outputPath,
        "--voice",
        voice,
        "--speed",
        String(speed),
      ],
      {
        cwd: projectRoot,
        timeout: PROCESS_TIMEOUT_MS,
        maxBuffer: 1024 * 1024,
        windowsHide: true,
        shell: false,
      }
    );

    const outputStats = await stat(outputPath);

    if (!outputStats.isFile() || outputStats.size === 0) {
      throw new Error(
        "Generated voiceover file is invalid."
      );
    }

    const header = await readFile(outputPath, {
      encoding: null,
    });

    const riffHeader = header
      .subarray(0, 4)
      .toString("ascii");

    const waveHeader = header
      .subarray(8, 12)
      .toString("ascii");

    if (riffHeader !== "RIFF" || waveHeader !== "WAVE") {
      await rm(outputPath, {
        force: true,
      });

      throw new Error(
        "Generated output is not a valid WAV file."
      );
    }

    const voiceoverUrl =
      `/generated/voice/${outputFilename}`;

    const { data: updatedItem, error: updateError } =
      await supabase
        .from("content_items")
        .update({
          voiceover_url: voiceoverUrl,
          status: "voiceover-ready",
          updated_at: new Date().toISOString(),
        })
        .eq("id", item.id)
        .eq("user_id", user.id)
        .select("*")
        .single();

    if (updateError) {
      await rm(outputPath, {
        force: true,
      });

      throw new Error(updateError.message);
    }

    return NextResponse.json({
      success: true,
      voiceoverUrl,
      item: updatedItem,
    });
  } catch (error) {
    console.error("Voice generation API error:", error);

    const message =
      error instanceof Error
        ? error.message
        : "Voiceover generation failed.";

    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      {
        status: 500,
      }
    );
  } finally {
    if (temporaryInputPath) {
      await rm(temporaryInputPath, {
        force: true,
      }).catch(() => undefined);
    }
  }
}
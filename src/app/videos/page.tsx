"use client";

import { useCallback, useEffect, useState } from "react";
import AppShell from "@/components/layout/AppShell";
import {
  type ContentItem,
  getContentItems,
} from "@/services/content";
import type { ScenePlan } from "@/lib/ai/scene-types";

type SceneApiResponse = {
  success?: boolean;
  error?: string;
  scenePlan?: ScenePlan;
  item?: ContentItem;
};

export default function VideosPage() {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [runningSceneId, setRunningSceneId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const loadVideos = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getContentItems();

      const videoItems = data.filter(
        (item) =>
          Boolean(item.script) ||
          Boolean(item.video_prompt) ||
          Boolean(item.voiceover_url) ||
          Boolean(item.scene_plan)
      );

      setItems(videoItems);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load video projects."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadVideos();
  }, [loadVideos]);

  async function generateScenes(item: ContentItem) {
    if (!item.script?.trim()) {
      setError("Generate a script before creating scenes.");
      return;
    }

    try {
      setError("");
      setRunningSceneId(item.id);

      const response = await fetch("/api/ai/scenes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          itemId: item.id,
        }),
      });

      const result = (await response.json()) as SceneApiResponse;

      if (!response.ok) {
        throw new Error(
          result.error || "Scene generation failed."
        );
      }

      if (!result.item || !result.scenePlan) {
        throw new Error(
          "Scene Planner returned an incomplete response."
        );
      }

      setItems((currentItems) =>
        currentItems.map((currentItem) =>
          currentItem.id === item.id
            ? {
                ...currentItem,
                ...result.item,
                scene_plan: result.scenePlan ?? null,
              }
            : currentItem
        )
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Scene generation failed."
      );
    } finally {
      setRunningSceneId(null);
    }
  }

  return (
    <AppShell>
      <section className="p-6 md:p-10">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.3em] text-zinc-500">
            Media Production
          </p>

          <h1 className="mt-3 text-4xl font-bold text-white">
            Videos
          </h1>

          <p className="mt-3 max-w-2xl text-zinc-400">
            Convert completed scripts into scenes, voiceovers, visuals,
            captions, and final videos.
          </p>
        </div>

        {error && (
          <div className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        <div className="mt-8">
          {loading ? (
            <p className="text-sm text-zinc-500">
              Loading video projects...
            </p>
          ) : items.length === 0 ? (
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-8">
              <p className="text-zinc-400">
                No scripted content is ready for media generation.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {items.map((item) => {
                const isGeneratingScenes =
                  runningSceneId === item.id;

                const scenes = Array.isArray(
                  item.scene_plan?.scenes
                )
                  ? item.scene_plan.scenes
                  : [];

                return (
                  <article
                    key={item.id}
                    className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6"
                  >
                    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                      <div>
                        <h2 className="text-xl font-semibold text-white">
                          {item.title}
                        </h2>

                        <p className="mt-2 text-sm text-zinc-500">
                          {item.niche || "General"} •{" "}
                          {item.platform || "No platform"}
                        </p>
                      </div>

                      <span className="w-fit rounded-full border border-zinc-700 px-3 py-1 text-xs text-zinc-400">
                        {item.status || "unknown"}
                      </span>
                    </div>

                    <div className="mt-6 grid gap-3 sm:grid-cols-2">
                      <button
                        type="button"
                        disabled={!item.script || isGeneratingScenes}
                        onClick={() => void generateScenes(item)}
                        className="rounded-xl bg-white px-4 py-3 text-sm font-semibold text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {isGeneratingScenes
                          ? "Generating Scenes..."
                          : item.scene_plan
                            ? "Regenerate Scenes"
                            : "Generate Scenes"}
                      </button>

                      <button
                        type="button"
                        disabled={!item.script}
                        className="rounded-xl border border-zinc-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Generate Voiceover
                      </button>
                    </div>

                    {item.scene_plan && (
                      <div className="mt-8">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <h3 className="text-lg font-semibold text-white">
                              Scene Plan
                            </h3>

                            <p className="mt-1 text-sm text-zinc-500">
                              {scenes.length} scenes •{" "}
                              {item.scene_plan.totalDurationSeconds} seconds
                            </p>
                          </div>

                          <span className="w-fit rounded-full bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-400">
                            Ready
                          </span>
                        </div>

                        {scenes.length === 0 ? (
                          <p className="mt-5 text-sm text-zinc-500">
                            The saved scene plan contains no scenes.
                          </p>
                        ) : (
                          <div className="mt-5 grid gap-4 xl:grid-cols-2">
                            {scenes.map((scene, index) => (
                              <div
                                key={`${item.id}-scene-${scene.id}-${index}`}
                                className="rounded-xl border border-zinc-800 bg-zinc-950 p-5"
                              >
                                <div className="flex items-center justify-between gap-4">
                                  <h4 className="font-semibold text-white">
                                    Scene {scene.id}
                                  </h4>

                                  <span className="rounded-full border border-zinc-800 px-3 py-1 text-xs text-zinc-400">
                                    {scene.durationSeconds}s
                                  </span>
                                </div>

                                <SceneField
                                  label="Narration"
                                  value={scene.narration}
                                />

                                <SceneField
                                  label="Image prompt"
                                  value={scene.imagePrompt}
                                />

                                <SceneField
                                  label="Caption"
                                  value={scene.caption}
                                />

                                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                                  <SceneField
                                    label="Camera"
                                    value={scene.cameraMovement}
                                  />

                                  <SceneField
                                    label="Transition"
                                    value={scene.transition}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {item.voiceover_url && (
                      <div className="mt-8">
                        <p className="mb-3 text-sm font-medium text-zinc-300">
                          Voiceover
                        </p>

                        <audio
                          controls
                          preload="metadata"
                          className="w-full"
                          src={item.voiceover_url}
                        >
                          Your browser does not support audio playback.
                        </audio>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </AppShell>
  );
}

type SceneFieldProps = {
  label: string;
  value: string;
};

function SceneField({
  label,
  value,
}: SceneFieldProps) {
  return (
    <div className="mt-4">
      <p className="text-xs font-medium uppercase tracking-wider text-zinc-600">
        {label}
      </p>

      <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-zinc-400">
        {value?.trim() || "Not provided."}
      </p>
    </div>
  );
}
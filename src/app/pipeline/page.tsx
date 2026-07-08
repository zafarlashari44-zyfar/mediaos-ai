// src/app/pipeline/page.tsx
"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import AppShell from "@/components/layout/AppShell";
import { ContentItem, getContentItems } from "@/services/content";

const stages = [
  {
    key: "idea",
    title: "Ideas",
    description: "Raw content opportunities collected by the Trend Hunter.",
  },
  {
    key: "research",
    title: "Research",
    description: "Facts, sources, notes, angles, and competitor analysis.",
  },
  {
    key: "script",
    title: "Script",
    description: "Hooks, storytelling structure, voiceover, and CTAs.",
  },
  {
    key: "assets",
    title: "Assets",
    description: "Thumbnails, image prompts, B-roll notes, and voice assets.",
  },
  {
    key: "video",
    title: "Video",
    description: "Content ready for editing, rendering, or review.",
  },
  {
    key: "publish",
    title: "Publish",
    description: "Final content ready for YouTube, TikTok, and Instagram.",
  },
];

export default function PipelinePage() {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadItems() {
    try {
      setError("");
      setLoading(true);
      const data = await getContentItems();
      setItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load pipeline.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadItems();
  }, []);

  const stageData = useMemo(() => {
    return stages.map((stage) => {
      const stageItems = items.filter((item) => item.stage === stage.key);

      return {
        ...stage,
        items: stageItems,
        count: stageItems.length,
      };
    });
  }, [items]);

  return (
    <AppShell>
      <section className="p-6 md:p-10">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.3em] text-zinc-500">
            Workflow Engine
          </p>
          <h1 className="mt-3 text-4xl font-bold text-white">
            Content Pipeline
          </h1>
          <p className="mt-3 max-w-2xl text-zinc-400">
            Track every content asset from idea to publishing.
          </p>
        </div>

        {error && (
          <div className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {loading ? (
          <div className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-900 p-6 text-zinc-400">
            Loading pipeline...
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {stageData.map((stage) => (
              <div
                key={stage.key}
                className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6"
              >
                <div className="flex items-start justify-between">
                  <h2 className="text-xl font-semibold text-white">
                    {stage.title}
                  </h2>
                  <span className="rounded-full bg-zinc-800 px-3 py-1 text-xs text-zinc-400">
                    {stage.count} items
                  </span>
                </div>

                <p className="mt-4 min-h-16 text-sm leading-6 text-zinc-400">
                  {stage.description}
                </p>

                <div className="mt-6 border-t border-zinc-800 pt-5">
                  {stage.items.length === 0 ? (
                    <p className="text-sm text-zinc-600">No items yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {stage.items.slice(0, 4).map((item) => (
                        <Link
                          href={`/content/${item.id}`}
                          key={item.id}
                          className="block rounded-xl border border-zinc-800 bg-zinc-950 p-4 transition hover:border-zinc-600 hover:bg-zinc-900"
                        >
                          <p className="font-medium text-white">{item.title}</p>
                          <p className="mt-1 text-xs text-zinc-500">
                            {item.platform || "No platform"} •{" "}
                            {item.status || "No status"}
                          </p>
                        </Link>
                      ))}

                      {stage.items.length > 4 && (
                        <p className="text-xs text-zinc-500">
                          +{stage.items.length - 4} more
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </AppShell>
  );
}
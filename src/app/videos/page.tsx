"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/layout/AppShell";
import {
  ContentItem,
  getContentItems,
} from "@/services/content";

export default function VideosPage() {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadVideos() {
      try {
        setLoading(true);
        setError("");

        const data = await getContentItems();

        setItems(
          data.filter(
            (item) =>
              Boolean(item.script) ||
              Boolean(item.video_prompt) ||
              Boolean(item.voiceover_url)
          )
        );
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load video items."
        );
      } finally {
        setLoading(false);
      }
    }

    loadVideos();
  }, []);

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
            Generate voiceovers, visual assets, captions, and final videos from
            your completed scripts.
          </p>
        </div>

        {error && (
          <div className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        <div className="mt-8">
          {loading ? (
            <p className="text-sm text-zinc-500">Loading video projects...</p>
          ) : items.length === 0 ? (
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-8">
              <p className="text-zinc-400">
                No scripted content is ready for media generation.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 xl:grid-cols-2">
              {items.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-semibold text-white">
                        {item.title}
                      </h2>

                      <p className="mt-2 text-sm text-zinc-500">
                        {item.niche || "General"} •{" "}
                        {item.platform || "No platform"}
                      </p>
                    </div>

                    <span className="rounded-full border border-zinc-700 px-3 py-1 text-xs text-zinc-400">
                      {item.status}
                    </span>
                  </div>

                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    <button
                      disabled={!item.script}
                      className="rounded-xl bg-white px-4 py-3 text-sm font-semibold text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Generate Voiceover
                    </button>

                    <button
                      disabled={!item.script}
                      className="rounded-xl border border-zinc-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Generate Visual Plan
                    </button>
                  </div>

                  {item.voiceover_url && (
                    <div className="mt-6">
                      <p className="mb-2 text-sm font-medium text-zinc-300">
                        Voiceover
                      </p>

                      <audio
                        controls
                        className="w-full"
                        src={item.voiceover_url}
                      />
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </AppShell>
  );
}
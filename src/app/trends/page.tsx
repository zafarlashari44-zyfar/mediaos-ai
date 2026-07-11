"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/layout/AppShell";
import {
  ContentItem,
  createContentItem,
  getContentItems,
} from "@/services/content";

export default function TrendsPage() {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [title, setTitle] = useState("");
  const [niche, setNiche] = useState("AI Automation");
  const [platform, setPlatform] = useState("YouTube Shorts");
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadItems() {
    try {
      setLoading(true);
      const data = await getContentItems();
      setItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load ideas.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    try {
      await createContentItem({
        title,
        niche,
        platform,
        stage: "idea",
        status: "manual",
        score: 70,
      });

      setTitle("");
      await loadItems();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save idea.");
    }
  }

  async function handleGenerateTrends() {
    setError("");
    setAiLoading(true);

    try {
      const response = await fetch("/api/ai/trends", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          niche,
          platform,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "AI generation failed.");
      }

      await loadItems();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to generate AI trends."
      );
    } finally {
      setAiLoading(false);
    }
  }

  useEffect(() => {
    loadItems();
  }, []);

  return (
    <AppShell>
      <section className="p-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-start">
          <div>
            <h1 className="text-4xl font-bold">Trends</h1>
            <p className="mt-3 max-w-2xl text-zinc-400">
              Save manual ideas or let the Trend Hunter generate profitable
              content ideas using AI.
            </p>
          </div>

          <button
            onClick={handleGenerateTrends}
            disabled={aiLoading}
            className="rounded-xl bg-white px-5 py-3 font-semibold text-black disabled:cursor-not-allowed disabled:opacity-60"
          >
            {aiLoading ? "Generating..." : "Generate AI Trends"}
          </button>
        </div>

        {error && (
          <div className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        <form
          onSubmit={handleCreate}
          className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-900 p-6"
        >
          <h2 className="text-xl font-semibold">Add Manual Idea</h2>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <input
              className="rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-white outline-none"
              placeholder="Idea title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <input
              className="rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-white outline-none"
              placeholder="Niche"
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              required
            />

            <select
              className="rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-white outline-none"
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
            >
              <option>YouTube Shorts</option>
              <option>TikTok</option>
              <option>Instagram Reels</option>
              <option>YouTube Longform</option>
            </select>
          </div>

          <button className="mt-5 rounded-xl border border-zinc-700 px-5 py-3 font-semibold text-white hover:bg-zinc-800">
            Save Manual Idea
          </button>
        </form>

        <div className="mt-8">
          <h2 className="text-2xl font-bold">Saved Ideas</h2>

          {loading ? (
            <p className="mt-5 text-zinc-400">Loading ideas...</p>
          ) : items.length === 0 ? (
            <p className="mt-5 text-zinc-400">No ideas saved yet.</p>
          ) : (
            <div className="mt-5 space-y-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6"
                >
                  <div className="flex items-start justify-between gap-6">
                    <div>
                      <h3 className="text-xl font-semibold">{item.title}</h3>

                      <p className="mt-2 text-sm text-zinc-500">
                        {item.niche || "No niche"} •{" "}
                        {item.platform || "No platform"}
                      </p>

                      {item.notes && (
                        <p className="mt-4 max-w-3xl text-sm leading-6 text-zinc-400">
                          {item.notes}
                        </p>
                      )}
                    </div>

                    <div className="text-right">
                      <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs text-blue-400">
                        {item.status}
                      </span>

                      <p className="mt-4 text-2xl font-bold text-green-400">
                        {item.score ?? 0}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </AppShell>
  );
}
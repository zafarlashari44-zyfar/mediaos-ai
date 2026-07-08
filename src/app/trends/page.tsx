"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import AppShell from "@/components/layout/AppShell";
import {
  ContentItem,
  createContentItem,
  getContentItems,
} from "@/services/content";

const platforms = [
  "YouTube Shorts",
  "TikTok",
  "Instagram Reels",
  "YouTube Longform",
];

export default function TrendsPage() {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [title, setTitle] = useState("");
  const [niche, setNiche] = useState("");
  const [platform, setPlatform] = useState(platforms[0]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [generatingId, setGeneratingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function loadItems() {
    try {
      setError("");
      setLoading(true);
      const data = await getContentItems();
      setItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load ideas.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const cleanTitle = title.trim();
    const cleanNiche = niche.trim();

    if (!cleanTitle) {
      setError("Idea title is required.");
      return;
    }

    try {
      setError("");
      setSaving(true);

      const newItem = await createContentItem({
        title: cleanTitle,
        niche: cleanNiche || undefined,
        platform,
        stage: "idea",
        status: "new",
        score: 80,
      });

      setItems((current) => [newItem, ...current]);
      setTitle("");
      setNiche("");
      setPlatform(platforms[0]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save idea.");
    } finally {
      setSaving(false);
    }
  }

  async function handleGenerate(itemId: string) {
    try {
      setError("");
      setGeneratingId(itemId);

      const response = await fetch("/api/ai/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ itemId }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Generation failed.");
      }

      setItems((current) =>
        current.map((item) => (item.id === itemId ? data.item : item))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed.");
    } finally {
      setGeneratingId(null);
    }
  }

  useEffect(() => {
    loadItems();
  }, []);

  return (
    <AppShell>
      <section className="p-6 md:p-10">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.3em] text-zinc-500">
            Content Intelligence
          </p>
          <h1 className="mt-3 text-4xl font-bold text-white">Trends</h1>
          <p className="mt-3 max-w-2xl text-zinc-400">
            Capture content opportunities and turn them into publish-ready
            assets.
          </p>
        </div>

        <form
          onSubmit={handleCreate}
          className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-900/80 p-6 shadow-2xl shadow-black/20"
        >
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-white">
                Add Content Idea
              </h2>
              <p className="mt-1 text-sm text-zinc-500">
                Start with a strong title. MediaOS can generate the full content
                package.
              </p>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-white px-5 py-3 font-semibold text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Idea"}
            </button>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <input
              className="rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-zinc-500"
              placeholder="Idea title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={saving}
              required
            />

            <input
              className="rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-zinc-500"
              placeholder="Niche e.g. AI tools, football, cars"
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              disabled={saving}
            />

            <select
              className="rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-white outline-none transition focus:border-zinc-500"
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              disabled={saving}
            >
              {platforms.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>
        </form>

        {error && (
          <div className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        <div className="mt-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Saved Ideas</h2>
            <span className="rounded-full border border-zinc-800 px-3 py-1 text-xs text-zinc-400">
              {items.length} total
            </span>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6 text-zinc-400">
              Loading ideas...
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-700 bg-zinc-900/50 p-8 text-center">
              <h3 className="text-lg font-semibold text-white">
                No ideas saved yet
              </h3>
              <p className="mt-2 text-sm text-zinc-500">
                Add your first content idea above.
              </p>
            </div>
          ) : (
            <div className="grid gap-4">
              {items.map((item) => (
                <Link
                  href={`/content/${item.id}`}
                  key={item.id}
                  className="block rounded-2xl border border-zinc-800 bg-zinc-900 p-6 transition hover:border-zinc-600 hover:shadow-xl"
                >
                  <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
                    <div>
                      <h3 className="text-xl font-semibold text-white">
                        {item.title}
                      </h3>

                      <p className="mt-2 text-sm text-zinc-500">
                        {item.niche || "No niche"} •{" "}
                        {item.platform || "No platform"}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-2">
                        <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-400">
                          {item.stage}
                        </span>

                        <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400">
                          {item.status}
                        </span>

                        <span className="rounded-full bg-purple-500/10 px-3 py-1 text-xs font-medium text-purple-400">
                          Score {item.score ?? 0}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleGenerate(item.id);
                      }}
                      disabled={generatingId === item.id}
                      className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {generatingId === item.id
                        ? "Generating..."
                        : "Generate Everything"}
                    </button>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </AppShell>
  );
}
"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/layout/AppShell";
import { ContentItem, createContentItem, getContentItems } from "@/services/content";

export default function TrendsPage() {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [title, setTitle] = useState("");
  const [niche, setNiche] = useState("");
  const [platform, setPlatform] = useState("YouTube Shorts");

  async function loadItems() {
    const data = await getContentItems();
    setItems(data);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();

    await createContentItem({
      title,
      niche,
      platform,
      stage: "idea",
      status: "new",
      score: 80,
    });

    setTitle("");
    setNiche("");
    setPlatform("YouTube Shorts");

    await loadItems();
  }

  useEffect(() => {
    loadItems();
  }, []);

  return (
    <AppShell>
      <section className="p-10">
        <h1 className="text-4xl font-bold">Trends</h1>
        <p className="mt-3 text-zinc-400">
          Save real content ideas to Supabase.
        </p>

        <form
          onSubmit={handleCreate}
          className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-900 p-6"
        >
          <h2 className="text-xl font-semibold">Add Content Idea</h2>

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

          <button className="mt-5 rounded-xl bg-white px-5 py-3 font-semibold text-black">
            Save Idea
          </button>
        </form>

        <div className="mt-8 space-y-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6"
            >
              <h2 className="text-xl font-semibold">{item.title}</h2>
              <p className="mt-2 text-sm text-zinc-500">
                {item.niche || "No niche"} • {item.platform || "No platform"}
              </p>
              <span className="mt-4 inline-block rounded-full bg-blue-500/10 px-3 py-1 text-xs text-blue-400">
                {item.stage}
              </span>
            </div>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
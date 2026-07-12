"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/layout/AppShell";
import {
  ContentItem,
  createContentItem,
  getContentItems,
} from "@/services/content";

type TrendIdea = {
  title: string;
  score: number;
  audience: string;
  hook: string;
  why_it_will_work: string;
};

export default function TrendsPage() {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [generatedIdeas, setGeneratedIdeas] = useState<TrendIdea[]>([]);
  const [savedTitles, setSavedTitles] = useState<string[]>([]);

  const [title, setTitle] = useState("");
  const [niche, setNiche] = useState("AI Automation");
  const [platform, setPlatform] = useState("YouTube Shorts");

  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [savingAll, setSavingAll] = useState(false);
  const [savingTitle, setSavingTitle] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function loadItems() {
    try {
      setLoading(true);
      setError("");

      const data = await getContentItems();
      setItems(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load ideas."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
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
      setError(
        err instanceof Error ? err.message : "Failed to save idea."
      );
    }
  }

  async function handleGenerateTrends() {
    setError("");
    setAiLoading(true);
    setGeneratedIdeas([]);
    setSavedTitles([]);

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

      if (!response.ok || !result.success) {
        throw new Error(result.error || "AI generation failed.");
      }

      if (!Array.isArray(result.trends)) {
        throw new Error("Invalid trend response received.");
      }

      setGeneratedIdeas(result.trends);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to generate AI trends."
      );
    } finally {
      setAiLoading(false);
    }
  }

  async function saveGeneratedIdea(idea: TrendIdea) {
    setError("");
    setSavingTitle(idea.title);

    try {
      await createContentItem({
        title: idea.title,
        niche,
        platform,
        stage: "idea",
        status: "ai-generated",
        score: idea.score,
        notes: [
          `Audience: ${idea.audience}`,
          `Hook: ${idea.hook}`,
          `Why it will work: ${idea.why_it_will_work}`,
        ].join("\n"),
      });

      setSavedTitles((current) => [...current, idea.title]);
      await loadItems();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save idea."
      );
    } finally {
      setSavingTitle(null);
    }
  }

  async function saveAllGeneratedIdeas() {
    const unsavedIdeas = generatedIdeas.filter(
      (idea) => !savedTitles.includes(idea.title)
    );

    if (unsavedIdeas.length === 0) {
      return;
    }

    setError("");
    setSavingAll(true);

    try {
      for (const idea of unsavedIdeas) {
        await createContentItem({
          title: idea.title,
          niche,
          platform,
          stage: "idea",
          status: "ai-generated",
          score: idea.score,
          notes: [
            `Audience: ${idea.audience}`,
            `Hook: ${idea.hook}`,
            `Why it will work: ${idea.why_it_will_work}`,
          ].join("\n"),
        });

        setSavedTitles((current) => [...current, idea.title]);
      }

      await loadItems();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save all ideas."
      );
    } finally {
      setSavingAll(false);
    }
  }

  useEffect(() => {
    loadItems();
  }, []);

  const unsavedCount = generatedIdeas.filter(
    (idea) => !savedTitles.includes(idea.title)
  ).length;

  return (
    <AppShell>
      <section className="p-6 md:p-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-start">
          <div>
            <h1 className="text-4xl font-bold text-white">Trends</h1>

            <p className="mt-3 max-w-2xl text-zinc-400">
              Generate viral content ideas with AI and save them directly into
              your content pipeline.
            </p>
          </div>

          <button
            type="button"
            onClick={handleGenerateTrends}
            disabled={aiLoading}
            className="rounded-xl bg-white px-5 py-3 font-semibold text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-60"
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
          <h2 className="text-xl font-semibold text-white">
            Add Manual Idea
          </h2>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <input
              className="rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-white outline-none transition focus:border-zinc-600"
              placeholder="Idea title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <input
              className="rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-white outline-none transition focus:border-zinc-600"
              placeholder="Niche"
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              required
            />

            <select
              className="rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-white outline-none transition focus:border-zinc-600"
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
            >
              <option>YouTube Shorts</option>
              <option>TikTok</option>
              <option>Instagram Reels</option>
              <option>YouTube Longform</option>
            </select>
          </div>

          <button
            type="submit"
            className="mt-5 rounded-xl border border-zinc-700 px-5 py-3 font-semibold text-white transition hover:bg-zinc-800"
          >
            Save Manual Idea
          </button>
        </form>

        {generatedIdeas.length > 0 && (
          <div className="mt-10">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <h2 className="text-2xl font-bold text-white">
                  Generated Ideas
                </h2>

                <p className="mt-2 text-sm text-zinc-400">
                  {generatedIdeas.length} ideas generated, {unsavedCount} not
                  saved.
                </p>
              </div>

              <button
                type="button"
                onClick={saveAllGeneratedIdeas}
                disabled={savingAll || unsavedCount === 0}
                className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {savingAll
                  ? "Saving All..."
                  : unsavedCount === 0
                    ? "All Ideas Saved"
                    : `Save All (${unsavedCount})`}
              </button>
            </div>

            <div className="mt-5 grid gap-5 xl:grid-cols-2">
              {generatedIdeas.map((idea, index) => {
                const isSaved = savedTitles.includes(idea.title);
                const isSaving = savingTitle === idea.title;

                return (
                  <article
                    key={`${idea.title}-${index}`}
                    className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6"
                  >
                    <div className="flex items-start justify-between gap-5">
                      <div>
                        <span className="text-sm font-medium text-zinc-500">
                          Idea {index + 1}
                        </span>

                        <h3 className="mt-2 text-xl font-semibold text-white">
                          {idea.title}
                        </h3>
                      </div>

                      <div className="rounded-xl bg-green-500/10 px-3 py-2 text-center">
                        <p className="text-xs text-green-400">Score</p>
                        <p className="text-xl font-bold text-green-400">
                          {idea.score}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 space-y-4 text-sm">
                      <div>
                        <p className="font-medium text-zinc-300">
                          Target Audience
                        </p>
                        <p className="mt-1 leading-6 text-zinc-400">
                          {idea.audience}
                        </p>
                      </div>

                      <div>
                        <p className="font-medium text-zinc-300">Hook</p>
                        <p className="mt-1 leading-6 text-zinc-400">
                          {idea.hook}
                        </p>
                      </div>

                      <div>
                        <p className="font-medium text-zinc-300">
                          Why It Will Work
                        </p>
                        <p className="mt-1 leading-6 text-zinc-400">
                          {idea.why_it_will_work}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => saveGeneratedIdea(idea)}
                      disabled={isSaved || isSaving || savingAll}
                      className="mt-6 w-full rounded-xl border border-zinc-700 px-4 py-3 font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isSaved
                        ? "Saved"
                        : isSaving
                          ? "Saving..."
                          : "Save Idea"}
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-10">
          <h2 className="text-2xl font-bold text-white">Saved Ideas</h2>

          {loading ? (
            <p className="mt-5 text-zinc-400">Loading ideas...</p>
          ) : items.length === 0 ? (
            <p className="mt-5 text-zinc-400">No ideas saved yet.</p>
          ) : (
            <div className="mt-5 space-y-4">
              {items.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6"
                >
                  <div className="flex items-start justify-between gap-6">
                    <div>
                      <h3 className="text-xl font-semibold text-white">
                        {item.title}
                      </h3>

                      <p className="mt-2 text-sm text-zinc-500">
                        {item.niche || "No niche"} •{" "}
                        {item.platform || "No platform"}
                      </p>

                      {item.notes && (
                        <p className="mt-4 whitespace-pre-line text-sm leading-6 text-zinc-400">
                          {item.notes}
                        </p>
                      )}
                    </div>

                    <div className="shrink-0 text-right">
                      <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs text-blue-400">
                        {item.status}
                      </span>

                      <p className="mt-4 text-2xl font-bold text-green-400">
                        {item.score ?? 0}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </AppShell>
  );
}
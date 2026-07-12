"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/layout/AppShell";
import {
  ContentItem,
  getContentItems,
  updateContentItem,
} from "@/services/content";

type ResearchData = Record<string, unknown>;

export default function ResearchPage() {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [research, setResearch] = useState<ResearchData | null>(null);

  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadItems() {
    try {
      setLoading(true);
      setError("");

      const data = await getContentItems();
      setItems(data);

      if (data.length > 0) {
        setSelectedId((current) => current || data[0].id);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load saved ideas."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadItems();
  }, []);

  const selectedItem =
    items.find((item) => item.id === selectedId) ?? null;

  function selectIdea(id: string) {
    setSelectedId(id);
    setResearch(null);
    setError("");
    setSuccess("");

    const item = items.find((current) => current.id === id);

    if (item?.research_notes) {
      try {
        setResearch(JSON.parse(item.research_notes));
      } catch {
        setResearch({
          research: item.research_notes,
        });
      }
    }
  }

  async function generateResearch() {
    if (!selectedItem) {
      setError("Select an idea first.");
      return;
    }

    setGenerating(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/ai/research", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: selectedItem.title,
          niche: selectedItem.niche || "General",
          platform: selectedItem.platform || "YouTube",
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.error || "Research generation failed."
        );
      }

      const generatedResearch = result.research as ResearchData;

      await updateContentItem(selectedItem.id, {
        research_notes: JSON.stringify(
          generatedResearch,
          null,
          2
        ),
        stage: "research",
        status: "researched",
      });

      setResearch(generatedResearch);
      setSuccess("Research generated and saved successfully.");

      await loadItems();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to generate research."
      );
    } finally {
      setGenerating(false);
    }
  }

  function renderValue(value: unknown): React.ReactNode {
    if (Array.isArray(value)) {
      return (
        <ul className="mt-2 space-y-2">
          {value.map((item, index) => (
            <li
              key={index}
              className="rounded-lg bg-zinc-950 px-4 py-3 text-sm text-zinc-300"
            >
              {typeof item === "object" && item !== null
                ? JSON.stringify(item, null, 2)
                : String(item)}
            </li>
          ))}
        </ul>
      );
    }

    if (typeof value === "object" && value !== null) {
      return (
        <pre className="mt-2 overflow-x-auto whitespace-pre-wrap rounded-lg bg-zinc-950 p-4 text-sm text-zinc-300">
          {JSON.stringify(value, null, 2)}
        </pre>
      );
    }

    return (
      <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-zinc-400">
        {String(value ?? "")}
      </p>
    );
  }

  return (
    <AppShell>
      <section className="p-6 md:p-10">
        <div>
          <h1 className="text-4xl font-bold text-white">
            Research
          </h1>

          <p className="mt-3 max-w-2xl text-zinc-400">
            Select a saved idea and generate structured AI
            research for the content pipeline.
          </p>
        </div>

        {error && (
          <div className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {success && (
          <div className="mt-6 rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-300">
            {success}
          </div>
        )}

        <div className="mt-8 grid gap-6 xl:grid-cols-[380px_1fr]">
          <aside className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
            <h2 className="text-xl font-semibold text-white">
              Saved Ideas
            </h2>

            {loading ? (
              <p className="mt-5 text-sm text-zinc-400">
                Loading ideas...
              </p>
            ) : items.length === 0 ? (
              <p className="mt-5 text-sm text-zinc-400">
                No saved ideas found.
              </p>
            ) : (
              <div className="mt-5 space-y-3">
                {items.map((item) => {
                  const isSelected = item.id === selectedId;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectIdea(item.id)}
                      className={`w-full rounded-xl border p-4 text-left transition ${
                        isSelected
                          ? "border-blue-500 bg-blue-500/10"
                          : "border-zinc-800 bg-zinc-950 hover:border-zinc-700"
                      }`}
                    >
                      <h3 className="font-medium text-white">
                        {item.title}
                      </h3>

                      <p className="mt-2 text-xs text-zinc-500">
                        {item.niche || "General"} •{" "}
                        {item.platform || "YouTube"}
                      </p>

                      <div className="mt-3 flex items-center justify-between">
                        <span className="text-xs text-zinc-500">
                          {item.stage}
                        </span>

                        {item.research_notes && (
                          <span className="rounded-full bg-green-500/10 px-2 py-1 text-xs text-green-400">
                            Researched
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </aside>

          <main className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
            {!selectedItem ? (
              <p className="text-zinc-400">
                Select an idea to continue.
              </p>
            ) : (
              <>
                <div className="flex flex-col justify-between gap-5 md:flex-row md:items-start">
                  <div>
                    <p className="text-sm font-medium text-blue-400">
                      Selected Idea
                    </p>

                    <h2 className="mt-2 text-2xl font-bold text-white">
                      {selectedItem.title}
                    </h2>

                    <p className="mt-2 text-sm text-zinc-500">
                      {selectedItem.niche || "General"} •{" "}
                      {selectedItem.platform || "YouTube"}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={generateResearch}
                    disabled={generating}
                    className="rounded-xl bg-white px-5 py-3 font-semibold text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {generating
                      ? "Generating Research..."
                      : selectedItem.research_notes
                        ? "Regenerate Research"
                        : "Generate Research"}
                  </button>
                </div>

                {research ? (
                  <div className="mt-8 space-y-5">
                    {Object.entries(research).map(
                      ([key, value]) => (
                        <section
                          key={key}
                          className="rounded-xl border border-zinc-800 bg-zinc-950/50 p-5"
                        >
                          <h3 className="font-semibold capitalize text-white">
                            {key.replaceAll("_", " ")}
                          </h3>

                          {renderValue(value)}
                        </section>
                      )
                    )}
                  </div>
                ) : (
                  <div className="mt-8 rounded-xl border border-dashed border-zinc-700 p-10 text-center">
                    <p className="text-zinc-400">
                      No research generated for this idea yet.
                    </p>
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </section>
    </AppShell>
  );
}
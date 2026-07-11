"use client";

import { useEffect, useMemo, useState } from "react";
import AppShell from "@/components/layout/AppShell";
import {
  ContentItem,
  getContentItems,
  updateContentItem,
} from "@/services/content";

type WorkerAction = "research" | "script" | "thumbnail" | "seo";

const workers = [
  ["Trend Hunter", "Finds profitable content ideas and trending topics."],
  ["Researcher", "Turns topics into structured research notes."],
  ["Script Writer", "Writes hooks, scripts, CTAs, and voiceover drafts."],
  ["Thumbnail Designer", "Creates thumbnail ideas and image prompts."],
  ["SEO Specialist", "Generates titles, descriptions, keywords, and hashtags."],
  ["Publisher", "Prepares content for YouTube, TikTok, and Instagram."],
  ["Analyst", "Tracks performance and recommends what to create next."],
];

async function callAIWorker<T>(
  action: WorkerAction,
  payload: Record<string, string>
): Promise<T> {
  const response = await fetch(`/api/ai/${action}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || `${action} worker failed.`);
  }

  return data as T;
}

type ResearchResult = {
  research: string;
  keyPoints: string[];
  sources: string[];
};

type ScriptResult = {
  hook: string;
  script: string;
  cta: string;
};

type ThumbnailResult = {
  title: string;
  prompt: string;
};

type SEOResult = {
  title: string;
  description: string;
  keywords: string[];
  hashtags: string[];
};

export default function WorkersPage() {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [runningId, setRunningId] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function loadItems() {
    try {
      setError("");
      setLoading(true);
      const data = await getContentItems();
      setItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load workers.");
    } finally {
      setLoading(false);
    }
  }

  async function runResearch(item: ContentItem) {
  try {
    setError("");
    setRunningId(item.id);

    const response = await callAIWorker<{
      success: boolean;
      research: ResearchResult;
    }>("research", {
      title: item.title,
      niche: item.niche || "General",
      platform: item.platform || "Social media",
    });

    const result = response.research;

    if (!result) {
      throw new Error("Research worker returned no data.");
    }

    const keyPoints = Array.isArray(result.keyPoints)
      ? result.keyPoints
      : [];

    const sources = Array.isArray(result.sources)
      ? result.sources
      : [];

    const updated = await updateContentItem(item.id, {
      stage: "research",
      status: "researched",
      research_notes: [
        result.research ?? "",
        "",
        "Key Points:",
        ...keyPoints.map((point) => `- ${point}`),
        "",
        "Sources:",
        ...sources.map((source) => `- ${source}`),
      ].join("\n"),
      score: item.score ?? 80,
    });

    setItems((current) =>
      current.map((contentItem) =>
        contentItem.id === item.id ? updated : contentItem
      )
    );
  } catch (err) {
    setError(
      err instanceof Error
        ? err.message
        : "Research worker failed."
    );
  } finally {
    setRunningId(null);
  }
}
  async function runScriptWriter(item: ContentItem) {
    try {
      setError("");
      setRunningId(item.id);

      const result = await callAIWorker<ScriptResult>("script", {
        title: item.title,
        niche: item.niche || "General",
        platform: item.platform || "Social media",
        research: item.research_notes || "",
      });

      const updated = await updateContentItem(item.id, {
        stage: "script",
        status: "scripted",
        script: [
          "HOOK:",
          result.hook,
          "",
          "SCRIPT:",
          result.script,
          "",
          "CTA:",
          result.cta,
        ].join("\n"),
        score: item.score ?? 85,
      });

      setItems((current) =>
        current.map((contentItem) =>
          contentItem.id === item.id ? updated : contentItem
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Script writer failed.");
    } finally {
      setRunningId(null);
    }
  }

  async function runThumbnail(item: ContentItem) {
    try {
      setError("");
      setRunningId(item.id);

      const result = await callAIWorker<ThumbnailResult>("thumbnail", {
        title: item.title,
        niche: item.niche || "General",
        script: item.script || "",
      });

      const updated = await updateContentItem(item.id, {
        stage: "assets",
        status: "thumbnail-ready",
        thumbnail_prompt: [`TEXT: ${result.title}`, "", result.prompt].join(
          "\n"
        ),
        score: item.score ?? 88,
      });

      setItems((current) =>
        current.map((contentItem) =>
          contentItem.id === item.id ? updated : contentItem
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Thumbnail worker failed.");
    } finally {
      setRunningId(null);
    }
  }

  async function runSEO(item: ContentItem) {
    try {
      setError("");
      setRunningId(item.id);

      const result = await callAIWorker<SEOResult>("seo", {
        title: item.title,
        niche: item.niche || "General",
        platform: item.platform || "Social media",
        script: item.script || "",
      });

      const updated = await updateContentItem(item.id, {
        stage: "publish",
        status: "seo-ready",
        seo_title: result.title,
        seo_description: result.description,
        seo_keywords: result.keywords.join(", "),
        hashtags: result.hashtags.join(" "),
        score: item.score ?? 90,
      });

      setItems((current) =>
        current.map((contentItem) =>
          contentItem.id === item.id ? updated : contentItem
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "SEO worker failed.");
    } finally {
      setRunningId(null);
    }
  }

  useEffect(() => {
    loadItems();
  }, []);

  const ideaItems = useMemo(
    () => items.filter((item) => item.stage === "idea"),
    [items]
  );

  const researchItems = useMemo(
    () => items.filter((item) => item.stage === "research"),
    [items]
  );

  const scriptItems = useMemo(
    () => items.filter((item) => item.stage === "script"),
    [items]
  );

  const assetsItems = useMemo(
    () => items.filter((item) => item.stage === "assets"),
    [items]
  );

  return (
    <AppShell>
      <section className="p-6 md:p-10">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.3em] text-zinc-500">
            AI Operations
          </p>
          <h1 className="mt-3 text-4xl font-bold text-white">AI Workers</h1>
          <p className="mt-3 text-zinc-400">
            Run real server-side AI workers on your content pipeline.
          </p>
        </div>

        {error && (
          <div className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {workers.map(([name, role]) => (
            <div
              key={name}
              className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6"
            >
              <h2 className="text-xl font-semibold text-white">{name}</h2>
              <p className="mt-4 text-sm leading-6 text-zinc-400">{role}</p>
              <span className="mt-5 inline-block rounded-full bg-green-500/10 px-3 py-1 text-xs text-green-400">
                Ready
              </span>
            </div>
          ))}
        </div>

        <div className="mt-10 grid gap-6 xl:grid-cols-2">
          <WorkerQueue
            title="Research Worker Queue"
            description="Idea → research_notes"
            count={ideaItems.length}
            loading={loading}
            empty="No idea-stage items waiting."
            items={ideaItems}
            runningId={runningId}
            buttonLabel="Run Research"
            runningLabel="Researching..."
            onRun={runResearch}
          />

          <WorkerQueue
            title="Script Writer Queue"
            description="Research → script"
            count={researchItems.length}
            loading={loading}
            empty="No researched items waiting."
            items={researchItems}
            runningId={runningId}
            buttonLabel="Write Script"
            runningLabel="Writing..."
            onRun={runScriptWriter}
          />

          <WorkerQueue
            title="Thumbnail Queue"
            description="Script → thumbnail prompt"
            count={scriptItems.length}
            loading={loading}
            empty="No scripted items waiting."
            items={scriptItems}
            runningId={runningId}
            buttonLabel="Create Thumbnail"
            runningLabel="Creating..."
            onRun={runThumbnail}
          />

          <WorkerQueue
            title="SEO Queue"
            description="Assets → SEO metadata"
            count={assetsItems.length}
            loading={loading}
            empty="No asset-stage items waiting."
            items={assetsItems}
            runningId={runningId}
            buttonLabel="Generate SEO"
            runningLabel="Generating..."
            onRun={runSEO}
          />
        </div>
      </section>
    </AppShell>
  );
}

type WorkerQueueProps = {
  title: string;
  description: string;
  count: number;
  loading: boolean;
  empty: string;
  items: ContentItem[];
  runningId: string | null;
  buttonLabel: string;
  runningLabel: string;
  onRun: (item: ContentItem) => Promise<void>;
};

function WorkerQueue({
  title,
  description,
  count,
  loading,
  empty,
  items,
  runningId,
  buttonLabel,
  runningLabel,
  onRun,
}: WorkerQueueProps) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-white">{title}</h2>
          <p className="mt-1 text-sm text-zinc-500">{description}</p>
        </div>

        <span className="rounded-full border border-zinc-800 px-3 py-1 text-xs text-zinc-400">
          {count} waiting
        </span>
      </div>

      <div className="mt-6 space-y-4">
        {loading ? (
          <p className="text-sm text-zinc-500">Loading queue...</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-zinc-500">{empty}</p>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-4 rounded-xl border border-zinc-800 bg-zinc-950 p-4 md:flex-row md:items-center md:justify-between"
            >
              <div>
                <p className="font-medium text-white">{item.title}</p>
                <p className="mt-1 text-xs text-zinc-500">
                  {item.niche || "No niche"} • {item.platform || "No platform"}
                </p>
              </div>

              <button
                onClick={() => onRun(item)}
                disabled={runningId === item.id}
                className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {runningId === item.id ? runningLabel : buttonLabel}
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
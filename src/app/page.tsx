"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import AppShell from "@/components/layout/AppShell";
import { ContentItem, getContentItems } from "@/services/content";

const workers = [
  "Trend Hunter",
  "Researcher",
  "Script Writer",
  "Thumbnail Designer",
  "SEO Specialist",
  "Publisher",
  "Analyst",
];

export default function Home() {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    try {
      setError("");
      setLoading(true);
      const data = await getContentItems();
      setItems(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load dashboard."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  const stats = useMemo(() => {
    const total = items.length;
    const researched = items.filter((item) => item.research_notes).length;
    const scripted = items.filter((item) => item.script).length;
    const ready = items.filter((item) => item.stage === "publish").length;

    return [
      { label: "Ideas Generated", value: total.toString() },
      { label: "Research Complete", value: researched.toString() },
      { label: "Scripts Complete", value: scripted.toString() },
      { label: "Ready to Publish", value: ready.toString() },
    ];
  }, [items]);

  const pipeline = useMemo(() => {
    return [
      { label: "Ideas", count: items.filter((item) => item.stage === "idea").length },
      { label: "Research", count: items.filter((item) => item.stage === "research").length },
      { label: "Scripts", count: items.filter((item) => item.stage === "script").length },
      { label: "Assets", count: items.filter((item) => item.stage === "assets").length },
      { label: "Publish", count: items.filter((item) => item.stage === "publish").length },
    ];
  }, [items]);

  const recentItems = items.slice(0, 5);

  return (
    <AppShell>
      <section className="p-6 md:p-10">
        <div className="mb-8">
          <p className="text-sm font-medium uppercase tracking-[0.3em] text-zinc-500">
            Command Center
          </p>
          <h1 className="mt-3 text-4xl font-bold text-white">Dashboard</h1>
          <p className="mt-3 max-w-2xl text-zinc-400">
            Live overview of your AI content operating system.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6 text-zinc-400">
            Loading dashboard...
          </div>
        ) : (
          <>
            <div className="grid gap-6 md:grid-cols-4">
              {stats.map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6"
                >
                  <p className="text-sm text-zinc-500">{item.label}</p>
                  <h2 className="mt-3 text-3xl font-bold text-white">
                    {item.value}
                  </h2>
                </div>
              ))}
            </div>

            <div className="mt-10 grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-white">
                    Content Pipeline
                  </h2>
                  <Link
                    href="/pipeline"
                    className="text-sm text-zinc-400 hover:text-white"
                  >
                    View pipeline
                  </Link>
                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-5">
                  {pipeline.map((stage) => (
                    <div
                      key={stage.label}
                      className="rounded-xl border border-zinc-800 bg-zinc-950 p-4"
                    >
                      <p className="text-sm text-zinc-500">{stage.label}</p>
                      <p className="mt-2 text-2xl font-bold text-white">
                        {stage.count}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-8">
                  <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-zinc-500">
                    Recent Content
                  </h3>

                  <div className="mt-4 space-y-3">
                    {recentItems.length === 0 ? (
                      <p className="text-sm text-zinc-500">
                        No content created yet.
                      </p>
                    ) : (
                      recentItems.map((item) => (
                        <Link
                          href={`/content/${item.id}`}
                          key={item.id}
                          className="block rounded-xl border border-zinc-800 bg-zinc-950 p-4 transition hover:border-zinc-600 hover:bg-zinc-900"
                        >
                          <div className="flex items-center justify-between gap-4">
                            <div>
                              <p className="font-medium text-white">
                                {item.title}
                              </p>
                              <p className="mt-1 text-xs text-zinc-500">
                                {item.platform || "No platform"} •{" "}
                                {item.niche || "No niche"}
                              </p>
                            </div>

                            <span className="rounded-full bg-zinc-800 px-3 py-1 text-xs text-zinc-400">
                              {item.status}
                            </span>
                          </div>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
                <h2 className="text-xl font-semibold text-white">AI Workers</h2>

                <div className="mt-5 space-y-3">
                  {workers.map((worker) => (
                    <div
                      key={worker}
                      className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3"
                    >
                      <span className="text-white">{worker}</span>

                      <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs text-green-400">
                        Ready
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </section>
    </AppShell>
  );
}
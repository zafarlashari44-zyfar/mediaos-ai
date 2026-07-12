"use client";

import { useEffect, useMemo, useState } from "react";
import AppShell from "@/components/layout/AppShell";
import {
  ContentItem,
  getContentItems,
  updateContentItem,
} from "@/services/content";

function formatScriptResult(value: unknown): string {
  if (typeof value === "string") {
    return value;
  }

  if (!value || typeof value !== "object") {
    return String(value ?? "");
  }

  const record = value as Record<string, unknown>;

  const preferredKeys = [
    "script",
    "full_script",
    "voiceover_script",
    "content",
  ];

  for (const key of preferredKeys) {
    if (typeof record[key] === "string") {
      return record[key] as string;
    }
  }

  return Object.entries(record)
    .map(([key, item]) => {
      const heading = key
        .replaceAll("_", " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase());

      if (Array.isArray(item)) {
        return `${heading}\n${item
          .map((entry) =>
            typeof entry === "object"
              ? JSON.stringify(entry, null, 2)
              : `- ${String(entry)}`
          )
          .join("\n")}`;
      }

      if (typeof item === "object" && item !== null) {
        return `${heading}\n${JSON.stringify(item, null, 2)}`;
      }

      return `${heading}\n${String(item ?? "")}`;
    })
    .join("\n\n");
}

export default function ScriptsPage() {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [scriptText, setScriptText] = useState("");

  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadItems(preferredId?: string) {
    try {
      setLoading(true);
      setError("");

      const data = await getContentItems();

      const researchedItems = data.filter(
        (item) => Boolean(item.research_notes) || Boolean(item.script)
      );

      setItems(researchedItems);

      const nextSelectedId =
        preferredId ||
        selectedId ||
        researchedItems[0]?.id ||
        "";

      setSelectedId(nextSelectedId);

      const selected = researchedItems.find(
        (item) => item.id === nextSelectedId
      );

      setScriptText(selected?.script || "");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load content items."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadItems();
  }, []);

  const selectedItem = useMemo(
    () => items.find((item) => item.id === selectedId) ?? null,
    [items, selectedId]
  );

  function selectItem(id: string) {
    const item = items.find((current) => current.id === id);

    setSelectedId(id);
    setScriptText(item?.script || "");
    setError("");
    setSuccess("");
    setCopied(false);
  }

  async function generateScript() {
    if (!selectedItem) {
      setError("Select a researched idea first.");
      return;
    }

    if (!selectedItem.research_notes) {
      setError("Generate research for this idea first.");
      return;
    }

    try {
      setGenerating(true);
      setError("");
      setSuccess("");
      setCopied(false);

      const response = await fetch("/api/ai/script", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: selectedItem.title,
          niche: selectedItem.niche || "General",
          platform: selectedItem.platform || "YouTube",
          research: selectedItem.research_notes,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.error || "Script generation failed."
        );
      }

      const generatedScript = formatScriptResult(result.script);

      if (!generatedScript.trim()) {
        throw new Error("Gemini returned an empty script.");
      }

      await updateContentItem(selectedItem.id, {
        script: generatedScript,
        stage: "script",
        status: "script-ready",
      });

      setScriptText(generatedScript);
      setSuccess("Script generated and saved.");

      await loadItems(selectedItem.id);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to generate script."
      );
    } finally {
      setGenerating(false);
    }
  }

  async function saveScript() {
    if (!selectedItem) {
      setError("Select an item first.");
      return;
    }

    if (!scriptText.trim()) {
      setError("Script cannot be empty.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await updateContentItem(selectedItem.id, {
        script: scriptText.trim(),
        stage: "script",
        status: "script-ready",
      });

      setSuccess("Script changes saved.");
      await loadItems(selectedItem.id);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to save script."
      );
    } finally {
      setSaving(false);
    }
  }

  async function copyScript() {
    if (!scriptText.trim()) {
      return;
    }

    try {
      await navigator.clipboard.writeText(scriptText);
      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setError("Could not copy the script.");
    }
  }

  return (
    <AppShell>
      <section className="p-6 md:p-10">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.3em] text-zinc-500">
            Script Engine
          </p>

          <h1 className="mt-3 text-4xl font-bold text-white">
            Scripts
          </h1>

          <p className="mt-3 max-w-2xl text-zinc-400">
            Convert researched content ideas into editable scripts
            using Gemini.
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

        <div className="mt-8 grid gap-6 xl:grid-cols-[360px_1fr]">
          <aside className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
            <h2 className="text-xl font-semibold text-white">
              Researched Ideas
            </h2>

            {loading ? (
              <p className="mt-5 text-sm text-zinc-400">
                Loading ideas...
              </p>
            ) : items.length === 0 ? (
              <div className="mt-5 rounded-xl border border-dashed border-zinc-700 p-5">
                <p className="text-sm text-zinc-400">
                  No researched ideas found.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                {items.map((item) => {
                  const selected = item.id === selectedId;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectItem(item.id)}
                      className={`w-full rounded-xl border p-4 text-left transition ${
                        selected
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

                        {item.script ? (
                          <span className="rounded-full bg-green-500/10 px-2 py-1 text-xs text-green-400">
                            Script ready
                          </span>
                        ) : (
                          <span className="rounded-full bg-yellow-500/10 px-2 py-1 text-xs text-yellow-400">
                            Research ready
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
              <div className="rounded-xl border border-dashed border-zinc-700 p-10 text-center">
                <p className="text-zinc-400">
                  Select a researched idea.
                </p>
              </div>
            ) : (
              <>
                <div className="flex flex-col justify-between gap-5 md:flex-row md:items-start">
                  <div>
                    <p className="text-sm font-medium text-blue-400">
                      Selected Content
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
                    onClick={generateScript}
                    disabled={generating}
                    className="rounded-xl bg-white px-5 py-3 font-semibold text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {generating
                      ? "Generating Script..."
                      : selectedItem.script
                        ? "Regenerate Script"
                        : "Generate Script"}
                  </button>
                </div>

                <div className="mt-7">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="script-editor"
                      className="text-sm font-medium text-zinc-300"
                    >
                      Script Editor
                    </label>

                    <span className="text-xs text-zinc-500">
                      {scriptText.length} characters
                    </span>
                  </div>

                  <textarea
                    id="script-editor"
                    value={scriptText}
                    onChange={(event) =>
                      setScriptText(event.target.value)
                    }
                    placeholder="Generate a script or write one manually..."
                    className="mt-3 min-h-[520px] w-full resize-y rounded-xl border border-zinc-800 bg-zinc-950 p-5 text-sm leading-7 text-zinc-200 outline-none transition focus:border-zinc-600"
                  />
                </div>

                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={saveScript}
                    disabled={saving || !scriptText.trim()}
                    className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </button>

                  <button
                    type="button"
                    onClick={copyScript}
                    disabled={!scriptText.trim()}
                    className="rounded-xl border border-zinc-700 px-5 py-3 font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {copied ? "Copied" : "Copy Script"}
                  </button>
                </div>
              </>
            )}
          </main>
        </div>
      </section>
    </AppShell>
  );
}
import AppShell from "@/components/layout/AppShell";

const stages = [
  {
    title: "Ideas",
    description: "Raw content opportunities collected by the Trend Hunter.",
    count: 0,
  },
  {
    title: "Research",
    description: "Facts, sources, notes, angles, and competitor analysis.",
    count: 0,
  },
  {
    title: "Script",
    description: "Hooks, storytelling structure, voiceover, and CTAs.",
    count: 0,
  },
  {
    title: "Assets",
    description: "Thumbnails, image prompts, B-roll notes, and voice assets.",
    count: 0,
  },
  {
    title: "Video",
    description: "Content ready for editing, rendering, or review.",
    count: 0,
  },
  {
    title: "Publish",
    description: "Final content ready for YouTube, TikTok, and Instagram.",
    count: 0,
  },
];

export default function PipelinePage() {
  return (
    <AppShell>
      <section className="p-10">
        <div>
          <h1 className="text-4xl font-bold">Content Pipeline</h1>
          <p className="mt-3 max-w-2xl text-zinc-400">
            Track every content asset from idea to publishing. This will become
            the main workflow engine for your AI media business.
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {stages.map((stage) => (
            <div
              key={stage.title}
              className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6"
            >
              <div className="flex items-start justify-between">
                <h2 className="text-xl font-semibold">{stage.title}</h2>
                <span className="rounded-full bg-zinc-800 px-3 py-1 text-xs text-zinc-400">
                  Stage
                </span>
              </div>

              <p className="mt-4 min-h-16 text-sm leading-6 text-zinc-400">
                {stage.description}
              </p>

              <div className="mt-6 border-t border-zinc-800 pt-5">
                <p className="text-sm text-zinc-500">Items</p>
                <p className="mt-2 text-3xl font-bold">{stage.count}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
import AppShell from "@/components/layout/AppShell";

const scripts = [
  {
    title: "AI agents replacing repetitive office work",
    format: "Short-form video",
    status: "Draft needed",
    hook: "Most people are scared AI will replace them. The truth is sharper.",
  },
  {
    title: "No-code businesses using automation",
    format: "YouTube Short",
    status: "Draft needed",
    hook: "You do not need to code to build a business with automation.",
  },
];

export default function ScriptsPage() {
  return (
    <AppShell>
      <section className="p-10">
        <h1 className="text-4xl font-bold">Scripts</h1>

        <p className="mt-3 max-w-2xl text-zinc-400">
          The Script Writer turns research into hooks, voiceovers, story
          structure, and calls to action.
        </p>

        <div className="mt-8 grid gap-6">
          {scripts.map((script) => (
            <div
              key={script.title}
              className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6"
            >
              <div className="flex items-start justify-between gap-6">
                <div>
                  <h2 className="text-xl font-semibold">{script.title}</h2>
                  <p className="mt-2 text-sm text-zinc-500">{script.format}</p>
                </div>

                <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs text-blue-400">
                  {script.status}
                </span>
              </div>

              <div className="mt-6 rounded-xl border border-zinc-800 bg-zinc-950 p-5">
                <p className="text-sm text-zinc-500">Example hook</p>
                <p className="mt-2 text-zinc-300">{script.hook}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </AppShell>
  );
}

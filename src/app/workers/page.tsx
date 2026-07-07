import AppShell from "@/components/layout/AppShell";

const workers = [
  ["Trend Hunter", "Finds profitable content ideas and trending topics."],
  ["Researcher", "Turns topics into structured research notes."],
  ["Script Writer", "Writes hooks, scripts, CTAs, and voiceover drafts."],
  ["Thumbnail Designer", "Creates thumbnail ideas and image prompts."],
  ["SEO Specialist", "Generates titles, descriptions, keywords, and hashtags."],
  ["Publisher", "Prepares content for YouTube, TikTok, and Instagram."],
  ["Analyst", "Tracks performance and recommends what to create next."],
];

export default function WorkersPage() {
  return (
    <AppShell>
      <section className="p-10">
        <h1 className="text-4xl font-bold">AI Workers</h1>
        <p className="mt-3 text-zinc-400">Your automated media company team.</p>

        <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {workers.map(([name, role]) => (
            <div
              key={name}
              className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6"
            >
              <h2 className="text-xl font-semibold">{name}</h2>
              <p className="mt-4 text-sm leading-6 text-zinc-400">{role}</p>
              <span className="mt-5 inline-block rounded-full bg-green-500/10 px-3 py-1 text-xs text-green-400">
                Ready
              </span>
            </div>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
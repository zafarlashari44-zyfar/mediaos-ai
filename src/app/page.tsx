import AppShell from "@/components/layout/AppShell";

const stats = [
  { label: "Ideas Generated", value: "0" },
  { label: "AI Workers Active", value: "7" },
  { label: "Videos in Pipeline", value: "0" },
  { label: "Revenue Tracked", value: "£0" },
];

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
  return (
    <AppShell>
      <section className="p-10">
        <div className="mb-8">
          <h1 className="text-4xl font-bold">Dashboard</h1>

          <p className="mt-3 max-w-2xl text-zinc-400">
            MediaOS AI is your private AI content company.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-4">
          {stats.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6"
            >
              <p className="text-sm text-zinc-500">{item.label}</p>
              <h2 className="mt-3 text-3xl font-bold">{item.value}</h2>
            </div>
          ))}
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
            <h2 className="text-xl font-semibold">Content Pipeline</h2>

            <div className="mt-6 grid gap-4 md:grid-cols-4">
              {["Ideas", "Research", "Scripts", "Videos"].map((stage) => (
                <div
                  key={stage}
                  className="rounded-xl border border-zinc-800 bg-zinc-950 p-4"
                >
                  <p className="text-sm text-zinc-500">{stage}</p>
                  <p className="mt-2 text-2xl font-bold">0</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
            <h2 className="text-xl font-semibold">AI Workers</h2>

            <div className="mt-5 space-y-3">
              {workers.map((worker) => (
                <div
                  key={worker}
                  className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3"
                >
                  <span>{worker}</span>

                  <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs text-green-400">
                    Ready
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
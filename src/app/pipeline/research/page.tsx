import AppShell from "@/components/layout/AppShell";

const researchItems = [
  {
    topic: "AI agents replacing repetitive office work",
    status: "Waiting",
    sources: 0,
    notes: "Research agent will collect facts, examples, and source links.",
  },
  {
    topic: "No-code businesses using automation",
    status: "Waiting",
    sources: 0,
    notes: "Needs examples, pain points, and monetization angles.",
  },
];

export default function ResearchPage() {
  return (
    <AppShell>
      <section className="p-10">
        <h1 className="text-4xl font-bold">Research</h1>

        <p className="mt-3 max-w-2xl text-zinc-400">
          The Research Agent turns a trend into structured notes, facts,
          examples, objections, and video angles.
        </p>

        <div className="mt-8 grid gap-6">
          {researchItems.map((item) => (
            <div
              key={item.topic}
              className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6"
            >
              <div className="flex items-start justify-between gap-6">
                <div>
                  <h2 className="text-xl font-semibold">{item.topic}</h2>
                  <p className="mt-3 text-sm leading-6 text-zinc-400">
                    {item.notes}
                  </p>
                </div>

                <span className="rounded-full bg-yellow-500/10 px-3 py-1 text-xs text-yellow-400">
                  {item.status}
                </span>
              </div>

              <div className="mt-6 border-t border-zinc-800 pt-5">
                <p className="text-sm text-zinc-500">Sources collected</p>
                <p className="mt-1 text-2xl font-bold">{item.sources}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
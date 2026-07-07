import AppShell from "@/components/layout/AppShell";

const videos = [
  {
    title: "AI Agents Will Replace 40% of Office Work",
    platform: "YouTube",
    duration: "00:58",
    status: "Waiting for Generation",
  },
  {
    title: "No-Code AI Business",
    platform: "TikTok",
    duration: "00:45",
    status: "Waiting for Voice",
  },
  {
    title: "Top 5 AI Tools in 2026",
    platform: "Instagram",
    duration: "00:30",
    status: "Ready to Render",
  },
];

export default function VideosPage() {
  return (
    <AppShell>
      <section className="p-10">
        <h1 className="text-4xl font-bold">Videos</h1>

        <p className="mt-3 max-w-3xl text-zinc-400">
          Every generated video passes through rendering, voiceover,
          subtitles, thumbnail generation and publishing.
        </p>

        <div className="mt-8 space-y-5">
          {videos.map((video) => (
            <div
              key={video.title}
              className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold">
                    {video.title}
                  </h2>

                  <p className="mt-2 text-sm text-zinc-500">
                    {video.platform} • {video.duration}
                  </p>
                </div>

                <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs text-blue-400">
                  {video.status}
                </span>
              </div>

              <div className="mt-6 h-3 overflow-hidden rounded-full bg-zinc-800">
                <div className="h-full w-1/2 rounded-full bg-blue-500"></div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
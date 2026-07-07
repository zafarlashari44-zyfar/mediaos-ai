import { Bell, Search } from "lucide-react";

export default function Topbar() {
  return (
    <header className="flex h-20 items-center justify-between border-b border-zinc-800 bg-zinc-950 px-10">
      <div>
        <h2 className="text-xl font-semibold text-white">Command Center</h2>
        <p className="text-sm text-zinc-500">
          Manage your AI media business from one place.
        </p>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2 text-zinc-500 md:flex">
          <Search size={16} />
          <span className="text-sm">Search content, agents, analytics...</span>
        </div>

        <button className="rounded-xl border border-zinc-800 bg-zinc-900 p-3 text-zinc-400 hover:text-white">
          <Bell size={18} />
        </button>
      </div>
    </header>
  );
}
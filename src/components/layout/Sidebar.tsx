import Link from "next/link";
import {
  BarChart3,
  Bot,
  FileText,
  LayoutDashboard,
  Lightbulb,
  Rocket,
  Search,
  Settings,
  Video,
} from "lucide-react";

const navItems = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "AI Workers", href: "/workers", icon: Bot },
  { label: "Pipeline", href: "/pipeline", icon: Rocket },
  { label: "Trends", href: "/trends", icon: Lightbulb },
  { label: "Research", href: "/research", icon: Search },
  { label: "Scripts", href: "/scripts", icon: FileText },
  { label: "Videos", href: "/videos", icon: Video },
  { label: "Analytics", href: "/analytics", icon: BarChart3 },
  { label: "Settings", href: "/settings", icon: Settings },
];

export default function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 h-screen w-64 border-r border-zinc-800 bg-zinc-950 p-6">
      <div className="mb-10">
        <h1 className="text-2xl font-bold text-white">MediaOS AI</h1>
        <p className="mt-1 text-sm text-zinc-500">
          AI Content Operating System
        </p>
      </div>

      <nav className="space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-zinc-400 transition-all duration-200 hover:bg-zinc-900 hover:text-white"
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
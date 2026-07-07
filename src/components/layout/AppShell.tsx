import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-zinc-950 text-white">
      <Sidebar />
      <div className="ml-64">
        <Topbar />
        {children}
      </div>
    </main>
  );
}
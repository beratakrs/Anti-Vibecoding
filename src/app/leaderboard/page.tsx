import { SiteNavbar } from "@/components/layout/SiteNavbar";
import { LeaderboardView } from "@/components/leaderboard/LeaderboardView";

export default function LeaderboardPage() {
  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100">
      <div className="pointer-events-none fixed inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_at_top,rgba(251,191,36,0.08),transparent_65%)]" />
      <SiteNavbar />
      <main className="relative mx-auto max-w-[1080px] px-4 sm:px-6 py-8">
        <LeaderboardView />
      </main>
    </div>
  );
}

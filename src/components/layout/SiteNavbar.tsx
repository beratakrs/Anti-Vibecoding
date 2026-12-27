"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  TerminalSquare,
  Trophy,
  Layers,
  GitBranch,
  Home,
  LogIn,
  BookOpen,
  Wrench,
  Flame,
} from "lucide-react";
import { getRankForXp } from "@/engine/rankEngine";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { syncAllProgressOnLogin } from "@/lib/supabase/syncAll";
import { useUnifiedProgress } from "@/hooks/useUnifiedProgress";

/** Profile is reached via the rank/XP pill & account badge on the right. */
const NAV_LINKS = [
  { href: "/", label: "Ana Sayfa", icon: Home },
  { href: "/learn", label: "Eğitimler", icon: BookOpen },
  { href: "/cases", label: "Vakalar", icon: Layers },
  { href: "/toolkit", label: "Araçlar", icon: Wrench },
  { href: "/tree", label: "Mimari Ağaç", icon: GitBranch },
  { href: "/leaderboard", label: "Liderlik", icon: Trophy },
] as const;

export function SiteNavbar() {
  const pathname = usePathname();
  const { totalXp: xp, daily } = useUnifiedProgress();
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    void supabase.auth.getUser().then(async ({ data: { user } }) => {
      setUserEmail(user?.email ?? null);
      if (user) {
        await syncAllProgressOnLogin();
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user?.email ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const rank = getRankForXp(xp);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-400/12 bg-[#0B1120]/88 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 py-3">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-sky-400/30 bg-[#131E36] text-sky-300 shadow-[0_0_16px_rgba(56,189,248,0.14)] group-hover:border-sky-400/60 transition-colors">
              <TerminalSquare className="h-4 w-4" />
            </div>
            <div className="leading-tight">
              <span className="text-sm font-semibold tracking-tight text-slate-100">
                Anti-Vibecoding
              </span>
              <span className="ml-2 hidden sm:inline-block rounded border border-indigo-400/30 bg-indigo-500/15 px-1.5 py-0.5 font-mono text-[9px] font-medium text-indigo-200">
                ARENA
              </span>
            </div>
          </Link>

          <nav className="flex items-center gap-1">
            {NAV_LINKS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    isActive
                      ? "bg-[#16223C] text-sky-300 border border-sky-400/30"
                      : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-100 border border-transparent"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Live Streak, Rank, XP Pill & Auth Button (all lead to /profile) */}
        <div className="flex items-center gap-2">
          {daily.currentStreak > 0 && (
            <Link
              href="/#daily-audit"
              title={`${daily.currentStreak} günlük kesintisiz seri!`}
              className="hidden sm:inline-flex items-center gap-1 rounded-lg border border-orange-400/35 bg-orange-500/12 px-2 py-1 font-mono text-[11px] font-bold text-orange-200 hover:border-orange-400/60 transition-colors"
            >
              <Flame className="h-3.5 w-3.5 text-orange-400" />
              <span>{daily.currentStreak}</span>
            </Link>
          )}
          <Link href="/profile" title="Mimar Karnem" className="flex items-center gap-2 group">
            <div
              className={`hidden md:flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-opacity group-hover:opacity-90 ${rank.current.badgeColor}`}
            >
              <span className="font-mono text-[10px] opacity-80">
                L{rank.current.level}
              </span>
              <span>{rank.current.title}</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-lg border border-amber-400/30 bg-amber-500/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-amber-200 group-hover:border-amber-400/55 transition-colors">
              <Trophy className="h-3.5 w-3.5 text-amber-300" />
              <span>{xp} XP</span>
            </div>
          </Link>

          {userEmail ? (
            <Link
              href="/profile"
              title={userEmail}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-200 hover:bg-emerald-500/20 transition-colors"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              <span className="max-w-[110px] truncate">{userEmail.split("@")[0]}</span>
            </Link>
          ) : (
            <Link
              href="/auth"
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/35 bg-sky-500/15 px-2.5 py-1 text-[11px] font-semibold text-sky-200 hover:bg-sky-400 hover:text-slate-950 transition-colors"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Giriş Yap</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

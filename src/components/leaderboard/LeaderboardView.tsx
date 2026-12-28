"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { getRankForXp } from "@/engine/rankEngine";
import { useUnifiedProgress } from "@/hooks/useUnifiedProgress";
import { CASE_CATALOG } from "@/data/cases";
import { PageHeader } from "@/components/ui/PageHeader";
import { primaryButton, rowHover, secondaryButton } from "@/components/ui/styles";

interface LeaderboardEntry {
  display_name: string;
  total_xp: number;
  solved_count: number;
  flawless_count: number;
  lessons_count: number;
}

export function LeaderboardView() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [rpcMissing, setRpcMissing] = useState(false);
  const { totalXp: localXp } = useUnifiedProgress();
  const totalCases = CASE_CATALOG.length;

  useEffect(() => {
    const fetchLeaderboard = async () => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase.rpc("get_public_leaderboard", {
          limit_count: 25,
        });
        if (error) {
          setRpcMissing(true);
        } else if (Array.isArray(data)) {
          setEntries(
            data.map((row) => ({
              display_name: String(row.display_name ?? "Anonim Mimar"),
              total_xp: Number(row.total_xp ?? 0),
              solved_count: Number(row.solved_count ?? 0),
              flawless_count: Number(row.flawless_count ?? 0),
              lessons_count: Number(row.lessons_count ?? 0),
            }))
          );
        }
      } finally {
        setLoading(false);
      }
    };

    void fetchLeaderboard();
  }, []);

  return (
    <div className="mx-auto max-w-[1100px] space-y-6">
      <PageHeader
        title="Liderlik"
        description="Ders, vaka ve günlük radardan kazanılan toplam XP sıralaması. E-posta adresleri asla paylaşılmaz."
        aside={
          <Link href="/cases" className={primaryButton}>
            Vaka çöz →
          </Link>
        }
      />

      {rpcMissing && (
        <div className="border-l-2 border-amber-500/70 pl-3.5 text-[12.5px] text-slate-400">
          Supabase SQL Editor&apos;de{" "}
          <code className="font-mono text-slate-200">
            supabase/migrations/003_unified_progress.sql
          </code>{" "}
          dosyasını çalıştırdığında canlı sıralama otomatik aktif olur.
        </div>
      )}

      <div>
        <div className="grid grid-cols-12 gap-3 px-1 pb-2 text-[11px] uppercase tracking-[0.08em] text-slate-600">
          <span className="col-span-2 sm:col-span-1">#</span>
          <span className="col-span-5 sm:col-span-4">Mimar</span>
          <span className="hidden sm:col-span-3 sm:block">Rütbe</span>
          <span className="col-span-2 sm:col-span-2 text-center">Vaka</span>
          <span className="col-span-3 sm:col-span-2 text-right">XP</span>
        </div>

        <div className="divide-y divide-white/[0.06] border-y border-white/[0.06]">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-[13px] text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin" />
              Yükleniyor…
            </div>
          ) : entries.length === 0 ? (
            <div className="space-y-3 py-12 text-center">
              <p className="text-[14px] text-slate-300">
                Sıralama ilk kayıtlı mimarları bekliyor.
              </p>
              <p className="text-[12.5px] text-slate-500">
                Yerel puanın:{" "}
                <span className="font-mono text-slate-200">{localXp} XP</span>
              </p>
              <div className="pt-1">
                <Link href="/auth" className={secondaryButton}>
                  Giriş yap ve katıl
                </Link>
              </div>
            </div>
          ) : (
            entries.map((entry, idx) => {
              const rank = getRankForXp(entry.total_xp).current;
              return (
                <div
                  key={`${entry.display_name}-${idx}`}
                  className={`grid grid-cols-12 items-center gap-3 px-1 py-3 text-[13px] ${rowHover}`}
                >
                  <span className="col-span-2 font-mono text-[12px] text-slate-500 sm:col-span-1">
                    {idx + 1}
                  </span>
                  <span className="col-span-5 truncate font-medium text-slate-200 sm:col-span-4">
                    {entry.display_name}
                  </span>
                  <span className="hidden font-mono text-[11.5px] text-slate-500 sm:col-span-3 sm:block">
                    L{rank.level} · {rank.title}
                  </span>
                  <span className="col-span-2 text-center font-mono text-[12px] text-slate-400 sm:col-span-2">
                    {entry.solved_count}/{totalCases}
                  </span>
                  <span className="col-span-3 text-right font-mono text-[12.5px] text-slate-200 sm:col-span-2">
                    {entry.total_xp}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

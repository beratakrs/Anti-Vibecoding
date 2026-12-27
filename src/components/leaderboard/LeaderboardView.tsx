"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Trophy, Medal, Star, ArrowRight, ShieldCheck, Loader2 } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { getRankForXp } from "@/engine/rankEngine";
import { useUnifiedProgress } from "@/hooks/useUnifiedProgress";
import { CASE_CATALOG } from "@/data/cases";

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
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200">
            <Trophy className="h-3.5 w-3.5 text-amber-300" />
            Canlı Mimar Sıralaması
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-50">
            Liderlik Tablosu
          </h1>
          <p className="text-xs text-slate-400">
            Vakaları çözerek, sıfır hata bonusu kazanarak ve mimari katmanları tamamlayarak
            sıralamada yüksel.
          </p>
        </div>

        <Link
          href="/cases"
          className="inline-flex items-center gap-1.5 rounded-xl bg-sky-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-300 transition-colors"
        >
          Vaka Çöz & XP Kazan
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {rpcMissing && (
        <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-4 text-xs text-amber-100 space-y-1">
          <div className="font-semibold text-amber-200">
            Liderlik RPC Fonksiyonu Henüz Aktif Değil
          </div>
          <p className="text-slate-300">
            Supabase SQL Editor&apos;de{" "}
            <code className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-sky-300">
              supabase/migrations/003_unified_progress.sql
            </code>{" "}
            dosyasını çalıştırdığında canlı topluluk sıralaması ve eğitim senkronizasyonu burada otomatik görünür (e-posta
            adresleri gizli kalır).
          </p>
        </div>
      )}

      <div className="rounded-2xl border border-slate-400/15 bg-[#10182B]/95 overflow-hidden">
        <div className="grid grid-cols-12 border-b border-slate-400/12 bg-[#142038] px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          <span className="col-span-2 sm:col-span-1">Sıra</span>
          <span className="col-span-5 sm:col-span-5">Mimar</span>
          <span className="hidden sm:block sm:col-span-3">Rütbe</span>
          <span className="col-span-2 sm:col-span-1 text-center">Vaka</span>
          <span className="col-span-3 sm:col-span-2 text-right">XP</span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-xs text-slate-400">
            <Loader2 className="h-4 w-4 animate-spin text-sky-300" />
            Sıralama yükleniyor...
          </div>
        ) : entries.length === 0 ? (
          <div className="px-5 py-12 text-center space-y-2">
            <p className="text-sm font-medium text-slate-200">
              Liderlik tablosu ilk kayıtlı mimarları bekliyor!
            </p>
            <p className="text-xs text-slate-400">
              Şu anki yerel puanın: <strong className="text-amber-200 font-mono">{localXp} XP</strong>.
              Giriş yapıp ilk vakanı tamamladığında burada #1 sıraya yerleşirsin.
            </p>
            <div className="pt-2">
              <Link
                href="/auth"
                className="inline-flex items-center gap-1.5 rounded-xl border border-sky-400/35 bg-sky-500/15 px-3.5 py-2 text-xs font-semibold text-sky-200 hover:bg-sky-400 hover:text-slate-950 transition-colors"
              >
                Giriş Yap ve Sıralamaya Katıl
              </Link>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-slate-400/10">
            {entries.map((entry, idx) => {
              const rank = getRankForXp(entry.total_xp).current;
              const position = idx + 1;
              return (
                <div
                  key={`${entry.display_name}-${idx}`}
                  className="grid grid-cols-12 items-center px-5 py-3.5 text-xs hover:bg-[#15213A]/60 transition-colors"
                >
                  <div className="col-span-2 sm:col-span-1 flex items-center gap-1.5 font-mono font-bold">
                    {position <= 3 ? (
                      <Medal
                        className={`h-4 w-4 ${
                          position === 1
                            ? "text-amber-300"
                            : position === 2
                            ? "text-slate-300"
                            : "text-amber-600"
                        }`}
                      />
                    ) : (
                      <span className="text-slate-500">#{position}</span>
                    )}
                  </div>

                  <div className="col-span-5 sm:col-span-5 flex items-center gap-2 min-w-0">
                    <span className="truncate font-semibold text-slate-100">
                      {entry.display_name}
                    </span>
                    {entry.flawless_count > 0 && (
                      <span
                        title={`${entry.flawless_count} Sıfır Hata çözümü`}
                        className="inline-flex items-center gap-0.5 rounded bg-amber-500/15 border border-amber-400/30 px-1.5 py-0.5 font-mono text-[9px] text-amber-200"
                      >
                        <Star className="h-2.5 w-2.5" />
                        {entry.flawless_count}
                      </span>
                    )}
                  </div>

                  <div className="hidden sm:block sm:col-span-3">
                    <span
                      className={`inline-block rounded-md border px-2 py-0.5 text-[10px] font-semibold ${rank.badgeColor}`}
                    >
                      L{rank.level} · {rank.title}
                    </span>
                  </div>

                  <div className="col-span-2 sm:col-span-1 text-center font-mono text-slate-300">
                    {entry.solved_count}/{totalCases}
                  </div>

                  <div className="col-span-3 sm:col-span-2 text-right font-mono font-semibold text-amber-200">
                    {entry.total_xp} XP
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 text-[11px] text-slate-500">
        <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
        <span>
          Gizlilik korumalı: Liderlik tablosu yalnızca görünen ad ve XP&apos;yi paylaşır; e-posta
          adresleri RLS ile korunur.
        </span>
      </div>
    </div>
  );
}

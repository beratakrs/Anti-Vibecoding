"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Lock,
  ArrowRight,
  Trophy,
  Clock,
  Filter,
  Search,
  X,
} from "lucide-react";
import { ARCHITECTURE_TREE_DOMAINS, CASE_CATALOG } from "@/data/cases";
import { WORKBENCH_META } from "@/components/workbench/CaseWorkbench";
import { useUnifiedProgress } from "@/hooks/useUnifiedProgress";
import { getRankForXp } from "@/engine/rankEngine";
import type { CaseDifficulty, TreeDomainId } from "@/types/case";

export function CasesCatalogView() {
  const [difficultyFilter, setDifficultyFilter] = useState<CaseDifficulty | "Tümü">("Tümü");
  const [domainFilter, setDomainFilter] = useState<TreeDomainId | "Tümü">("Tümü");
  const [searchQuery, setSearchQuery] = useState("");
  const { cases: progress, totalXp } = useUnifiedProgress();

  const rank = getRankForXp(totalXp);

  const normalizedQuery = searchQuery.trim().toLocaleLowerCase("tr-TR");
  const filteredCases = CASE_CATALOG.filter((item) => {
    if (difficultyFilter !== "Tümü" && item.difficulty !== difficultyFilter) {
      return false;
    }
    if (domainFilter !== "Tümü" && item.treeDomainId !== domainFilter) {
      return false;
    }
    if (!normalizedQuery) return true;
    return (
      item.title.toLocaleLowerCase("tr-TR").includes(normalizedQuery) ||
      item.tagline.toLocaleLowerCase("tr-TR").includes(normalizedQuery) ||
      item.code.toLocaleLowerCase("tr-TR").includes(normalizedQuery) ||
      item.category.toLocaleLowerCase("tr-TR").includes(normalizedQuery)
    );
  });

  const activeCount = CASE_CATALOG.filter((c) => c.availability === "active").length;

  return (
    <div className="space-y-6">
      {/* Progress & Rank Summary Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 rounded-2xl border border-slate-400/15 bg-[#111B30]/95 p-5 flex flex-col justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-50">
              Vaka Kataloğu
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              Temel güvenlik açıklarından veritabanı RLS ve eşzamanlılık (concurrency) krizlerine
              kadar gerçek üretim senaryolarını çöz.
            </p>
          </div>

          <div className="space-y-3">
            {/* Search Input */}
            <div className="relative max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Vaka, kod veya kategori ara (RLS, 404, Webhook, IDOR)..."
                className="w-full rounded-xl border border-slate-400/20 bg-[#090F1E] pl-9 pr-9 py-2 text-xs text-slate-100 placeholder:text-slate-500 outline-none focus:border-sky-400/55"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Aramayı temizle"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-200 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400 mr-1">
                <Filter className="h-3.5 w-3.5" />
                Zorluk:
              </span>
              {(["Tümü", "Başlangıç", "Kolay", "Orta", "Zor"] as const).map((diff) => (
                <button
                  key={diff}
                  type="button"
                  onClick={() => setDifficultyFilter(diff)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    difficultyFilter === diff
                      ? "border-sky-400/45 bg-sky-500/15 text-sky-200"
                      : "border-slate-500/20 bg-[#0D1527] text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {diff}
                </button>
              ))}

              <span className="mx-2 h-4 w-px bg-slate-600/30 hidden sm:inline-block" />

              <select
                value={domainFilter}
                onChange={(e) => setDomainFilter(e.target.value as TreeDomainId | "Tümü")}
                aria-label="Mimari katman filtresi"
                className="rounded-lg border border-slate-500/25 bg-[#0D1527] px-2.5 py-1 text-xs text-slate-200 outline-none focus:border-sky-400/50"
              >
                <option value="Tümü">Tüm Mimari Katmanlar</option>
                {ARCHITECTURE_TREE_DOMAINS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.title}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Rank Card */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-400/15 bg-[#111B30]/95 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Mevcut Rütben
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-amber-200">
              <Trophy className="h-3.5 w-3.5 text-amber-300" />
              {totalXp} XP
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${rank.current.badgeColor}`}
            >
              L{rank.current.level} · {rank.current.title}
            </span>
            <span className="text-[11px] text-slate-400">
              {progress.completedSlugs.length}/{activeCount} aktif çözüldü
            </span>
          </div>

          <div className="space-y-1">
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 to-indigo-400 transition-all duration-500"
                style={{ width: `${Math.max(4, rank.progressPercent)}%` }}
              />
            </div>
            {rank.next && (
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>Sonraki: {rank.next.title}</span>
                <span>{Math.max(0, rank.next.minXp - totalXp)} XP kaldı</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Cases Table */}
      <div className="rounded-2xl border border-slate-400/15 bg-[#10182B]/95 overflow-hidden">
        <div className="hidden md:grid grid-cols-12 border-b border-slate-400/12 bg-[#142038] px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          <span className="col-span-1">Durum</span>
          <span className="col-span-5">Vaka</span>
          <span className="col-span-2">Katman</span>
          <span className="col-span-1">Zorluk</span>
          <span className="col-span-1">Ödül</span>
          <span className="col-span-2 text-right">Aksiyon</span>
        </div>

        <div className="divide-y divide-slate-400/10">
          {filteredCases.map((item) => {
            const isCompleted = progress.completedSlugs.includes(item.slug);
            const isActive = item.availability === "active";

            return (
              <div
                key={item.slug}
                className={`grid grid-cols-1 md:grid-cols-12 items-center gap-3 px-5 py-4 transition-colors ${
                  isActive ? "hover:bg-[#15213A]/70" : "opacity-65"
                }`}
              >
                <div className="md:col-span-1 flex items-center gap-2">
                  {isCompleted ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  ) : isActive ? (
                    <span className="h-2.5 w-2.5 rounded-full bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.8)]" />
                  ) : (
                    <Lock className="h-4 w-4 text-slate-500" />
                  )}
                  <span className="font-mono text-[11px] text-slate-400">{item.code}</span>
                </div>

                <div className="md:col-span-5 space-y-0.5">
                  <div className="text-sm font-semibold text-slate-100">{item.title}</div>
                  <p className="text-xs text-slate-400">{item.tagline}</p>
                </div>

                <div className="md:col-span-2 flex flex-wrap items-center gap-1.5">
                  <span className="inline-block rounded-md border border-slate-500/25 bg-slate-800/70 px-2 py-0.5 text-[11px] text-slate-300">
                    {item.category}
                  </span>
                  {item.workbenchType && (
                    <span
                      className={`inline-block rounded-md border px-1.5 py-0.5 font-mono text-[9.5px] font-semibold ${
                        WORKBENCH_META[item.workbenchType].badgeClass
                      }`}
                    >
                      {WORKBENCH_META[item.workbenchType].shortLabel}
                    </span>
                  )}
                </div>

                <div className="md:col-span-1">
                  <span
                    className={`inline-block rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                      item.difficulty === "Başlangıç"
                        ? "border-sky-400/35 bg-sky-500/12 text-sky-200"
                        : item.difficulty === "Kolay"
                        ? "border-emerald-400/30 bg-emerald-500/12 text-emerald-300"
                        : item.difficulty === "Orta"
                        ? "border-amber-400/30 bg-amber-500/12 text-amber-200"
                        : "border-rose-400/30 bg-rose-500/12 text-rose-300"
                    }`}
                  >
                    {item.difficulty}
                  </span>
                </div>

                <div className="md:col-span-1 flex items-center gap-2 md:block">
                  <span className="font-mono text-xs font-semibold text-amber-200">
                    +{item.xpReward} XP
                  </span>
                  <div className="flex items-center gap-1 text-[10px] text-slate-500">
                    <Clock className="h-3 w-3" />~{item.estimatedMinutes}dk
                  </div>
                </div>

                <div className="md:col-span-2 flex md:justify-end">
                  {isActive ? (
                    <Link
                      href={`/cases/${item.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-sky-400/15 border border-sky-400/35 px-3.5 py-2 text-xs font-semibold text-sky-200 hover:bg-sky-400 hover:text-slate-950 transition-all"
                    >
                      {isCompleted ? "Tekrar Çöz" : "Vakayı Çöz"}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-600/30 bg-slate-800/50 px-3 py-1.5 text-[11px] text-slate-400">
                      <Lock className="h-3 w-3" />
                      Yakında
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

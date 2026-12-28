"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Check, Search, X } from "lucide-react";
import { ARCHITECTURE_TREE_DOMAINS, CASE_CATALOG } from "@/data/cases";
import { WORKBENCH_META } from "@/components/workbench/CaseWorkbench";
import { PageHeader } from "@/components/ui/PageHeader";
import { UnderlineTabs } from "@/components/ui/UnderlineTabs";
import { DifficultyMark } from "@/components/ui/DifficultyMark";
import { rowHover } from "@/components/ui/styles";
import { useUnifiedProgress } from "@/hooks/useUnifiedProgress";
import { getRankForXp } from "@/engine/rankEngine";
import type { CaseDifficulty, TreeDomainId } from "@/types/case";

type DifficultyTab = "all" | CaseDifficulty;

const DIFFICULTY_ORDER: CaseDifficulty[] = ["Başlangıç", "Kolay", "Orta", "Zor"];

export function CasesCatalogView() {
  const [difficulty, setDifficulty] = useState<DifficultyTab>("all");
  const [domain, setDomain] = useState<TreeDomainId | "all">("all");
  const [query, setQuery] = useState("");
  const { cases: progress, totalXp } = useUnifiedProgress();

  const rank = getRankForXp(totalXp).current;

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("tr-TR");
    return CASE_CATALOG.filter((item) => {
      if (difficulty !== "all" && item.difficulty !== difficulty) return false;
      if (domain !== "all" && item.treeDomainId !== domain) return false;
      if (!q) return true;
      return (
        item.title.toLocaleLowerCase("tr-TR").includes(q) ||
        item.tagline.toLocaleLowerCase("tr-TR").includes(q) ||
        item.code.toLocaleLowerCase("tr-TR").includes(q) ||
        item.category.toLocaleLowerCase("tr-TR").includes(q)
      );
    });
  }, [difficulty, domain, query]);

  const activeCount = CASE_CATALOG.filter((c) => c.availability === "active").length;

  const tabs = [
    { id: "all" as DifficultyTab, label: "Tümü", count: CASE_CATALOG.length },
    ...DIFFICULTY_ORDER.map((d) => ({
      id: d as DifficultyTab,
      label: d,
      count: CASE_CATALOG.filter((c) => c.difficulty === d).length,
    })),
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Vakalar"
        description="Gerçek üretim hatalarını incele, kanıtı bul, mimari kararı ver."
        aside={
          <>
            L{rank.level} {rank.title} · {totalXp} XP ·{" "}
            {progress.completedSlugs.length}/{activeCount} çözüldü
          </>
        }
      />

      {/* Toolbar */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-600" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ara: RLS, 404, webhook…"
              className="w-full rounded-md border border-white/[0.08] bg-transparent py-1.5 pl-8 pr-8 text-[13px] text-slate-200 placeholder:text-slate-600 outline-none transition-colors focus:border-white/25"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Aramayı temizle"
                className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer text-slate-600 hover:text-slate-300"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <select
            value={domain}
            onChange={(e) => setDomain(e.target.value as TreeDomainId | "all")}
            aria-label="Mimari katman"
            className="rounded-md border border-white/[0.08] bg-[#0B1120] px-2.5 py-1.5 text-[13px] text-slate-300 outline-none focus:border-white/25"
          >
            <option value="all">Tüm katmanlar</option>
            {ARCHITECTURE_TREE_DOMAINS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.title}
              </option>
            ))}
          </select>
        </div>

        <UnderlineTabs
          ariaLabel="Zorluk"
          items={tabs}
          value={difficulty}
          onChange={setDifficulty}
        />
      </div>

      {/* List */}
      <div>
        <div className="hidden grid-cols-12 gap-3 px-1 pb-2 text-[11px] uppercase tracking-[0.08em] text-slate-600 md:grid">
          <span className="col-span-2">Kod</span>
          <span className="col-span-5">Vaka</span>
          <span className="col-span-2">Araç</span>
          <span className="col-span-2">Zorluk</span>
          <span className="col-span-1 text-right">XP</span>
        </div>

        <div className="divide-y divide-white/[0.06] border-y border-white/[0.06]">
          {filtered.length === 0 && (
            <div className="px-1 py-10 text-[13px] text-slate-500">
              Eşleşen vaka yok.{" "}
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setDifficulty("all");
                  setDomain("all");
                }}
                className="cursor-pointer text-slate-300 underline decoration-white/20 underline-offset-4"
              >
                Filtreleri temizle
              </button>
            </div>
          )}

          {filtered.map((item) => {
            const done = progress.completedSlugs.includes(item.slug);
            const isActive = item.availability === "active";
            const wb = item.workbenchType ? WORKBENCH_META[item.workbenchType] : null;

            const content = (
              <>
                <span className="col-span-4 flex items-center gap-2.5 md:col-span-2">
                  <span
                    className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border ${
                      done ? "border-emerald-500/70 bg-emerald-500/15" : "border-white/15"
                    }`}
                  >
                    {done && <Check className="h-2.5 w-2.5 text-emerald-400" />}
                  </span>
                  <span className="font-mono text-[12px] text-slate-500">{item.code}</span>
                </span>

                <span className="col-span-8 min-w-0 md:col-span-5">
                  <span className="block truncate text-[14px] text-slate-200">{item.title}</span>
                  <span className="mt-0.5 hidden truncate text-[12px] text-slate-500 sm:block">
                    {item.tagline}
                  </span>
                </span>

                <span className="hidden font-mono text-[11px] text-slate-500 md:col-span-2 md:block">
                  {wb?.shortLabel ?? "—"}
                </span>
                <span className="hidden md:col-span-2 md:block">
                  <DifficultyMark level={item.difficulty} />
                </span>
                <span className="hidden text-right font-mono text-[12px] text-slate-500 md:col-span-1 md:block">
                  {item.xpReward}
                </span>
              </>
            );

            return isActive ? (
              <Link
                key={item.slug}
                href={`/cases/${item.slug}`}
                className={`grid grid-cols-12 items-center gap-3 px-1 py-3 ${rowHover}`}
              >
                {content}
              </Link>
            ) : (
              <div
                key={item.slug}
                className="grid grid-cols-12 items-center gap-3 px-1 py-3 opacity-45"
              >
                {content}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

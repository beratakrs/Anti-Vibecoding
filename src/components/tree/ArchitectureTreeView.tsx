"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Globe,
  Database,
  ShieldCheck,
  Gauge,
  CheckCircle2,
  Lock,
  ArrowRight,
} from "lucide-react";
import { ARCHITECTURE_TREE_DOMAINS, CASE_CATALOG } from "@/data/cases";
import { loadProgress } from "@/engine/simulatorEngine";
import type { ProgressState, TreeDomainId } from "@/types/case";

function getDomainIcon(id: TreeDomainId) {
  switch (id) {
    case "client-network":
      return Globe;
    case "database-rls":
      return Database;
    case "auth-security":
      return ShieldCheck;
    case "scale-performance":
      return Gauge;
    default:
      return Globe;
  }
}

export function ArchitectureTreeView() {
  const [progress, setProgress] = useState<ProgressState>({
    completedSlugs: [],
    flawlessSlugs: [],
    totalXp: 0,
    attempts: [],
  });

  useEffect(() => {
    setProgress(loadProgress());
  }, []);

  return (
    <div className="space-y-8">
      <div className="max-w-2xl space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-50">
          Mimari Bilgi Ağacı
        </h1>
        <p className="text-xs sm:text-sm leading-relaxed text-slate-400">
          Yazılım mimarisini dağınık derslerle değil, sistemin gerçek katmanları üzerinden
          öğren: Tarayıcıdan başla, veritabanı çekirdeğine ve ölçekleme krizlerine kadar in.
        </p>
      </div>

      {/* Connected Vertical Architecture Skill Tree */}
      <div className="relative space-y-6">
        {/* Vertical trunk line */}
        <div className="pointer-events-none absolute left-6 top-8 bottom-8 w-px bg-gradient-to-b from-sky-400/50 via-indigo-400/35 to-slate-600/20 hidden sm:block" />

        {ARCHITECTURE_TREE_DOMAINS.map((domain) => {
          const Icon = getDomainIcon(domain.id);
          const domainCases = CASE_CATALOG.filter((c) => c.treeDomainId === domain.id);
          const completedInDomain = domainCases.filter((c) =>
            progress.completedSlugs.includes(c.slug)
          ).length;
          const domainPct = domainCases.length
            ? Math.round((completedInDomain / domainCases.length) * 100)
            : 0;

          return (
            <div key={domain.id} className="relative sm:pl-16">
              {/* Tree Node Marker */}
              <div
                className={`hidden sm:flex absolute left-1.5 top-5 h-9 w-9 items-center justify-center rounded-xl border shadow-[0_0_20px_rgba(56,189,248,0.16)] ${
                  domainPct === 100
                    ? "border-emerald-400/55 bg-emerald-500/15 text-emerald-300"
                    : "border-sky-400/40 bg-[#131E36] text-sky-300"
                }`}
              >
                <Icon className="h-4 w-4" />
              </div>

              <div className="rounded-2xl border border-slate-400/15 bg-[#111B30]/95 p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-sky-300">
                        Katman 0{domain.order}
                      </span>
                      <span className="text-slate-600">·</span>
                      <span className="text-xs text-slate-400">{domain.subtitle}</span>
                    </div>
                    <h2 className="text-base font-semibold text-slate-100">
                      {domain.title}
                    </h2>
                    <p className="text-xs text-slate-400">{domain.description}</p>
                  </div>

                  <div className="flex flex-col items-end gap-1.5">
                    <span className="rounded-lg border border-slate-500/25 bg-[#0B1120] px-2.5 py-1 font-mono text-[11px] text-slate-300">
                      {completedInDomain}/{domainCases.length} Tamamlandı (%{domainPct})
                    </span>
                    <div className="h-1.5 w-32 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          domainPct === 100 ? "bg-emerald-400" : "bg-sky-400"
                        }`}
                        style={{ width: `${domainPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Branch Case Nodes */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {domainCases.map((c) => {
                    const isDone = progress.completedSlugs.includes(c.slug);
                    const isFlawless = progress.flawlessSlugs.includes(c.slug);
                    const isActive = c.availability === "active";

                    const cardBody = (
                      <div
                        className={`flex flex-col justify-between h-full rounded-xl border p-3.5 transition-all ${
                          isDone
                            ? "border-emerald-400/40 bg-emerald-500/8"
                            : isActive
                            ? "border-slate-400/20 bg-[#0C1425] hover:border-sky-400/50 hover:bg-[#131E36]"
                            : "border-slate-500/12 bg-[#0B1120]/60 opacity-65"
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[10px] text-sky-300">
                              {c.code} · {c.difficulty}
                            </span>
                            <div className="flex items-center gap-1.5">
                              {isFlawless && (
                                <span
                                  title="Sıfır Hata Bonusu ile çözüldü"
                                  className="rounded bg-amber-500/15 border border-amber-400/35 px-1.5 py-0.5 text-[9px] font-semibold text-amber-200"
                                >
                                  ★ Sıfır Hata
                                </span>
                              )}
                              <span className="font-mono text-[10px] text-amber-200">
                                +{c.xpReward} XP
                              </span>
                              {isDone ? (
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                              ) : !isActive ? (
                                <Lock className="h-3.5 w-3.5 text-slate-500" />
                              ) : null}
                            </div>
                          </div>
                          <div className="text-xs font-semibold text-slate-100">
                            {c.title}
                          </div>
                          <p className="text-[11px] leading-relaxed text-slate-400">
                            {c.tagline}
                          </p>
                        </div>

                        <div className="mt-3 pt-2 border-t border-slate-400/10 flex items-center justify-between text-[11px]">
                          <span className={isActive ? "text-sky-300 font-medium" : "text-slate-500"}>
                            {isDone
                              ? "Tamamlandı — Tekrar İncele"
                              : isActive
                              ? "Vakayı Başlat"
                              : "Yakında Açılacak"}
                          </span>
                          {isActive && <ArrowRight className="h-3.5 w-3.5 text-sky-300" />}
                        </div>
                      </div>
                    );

                    return isActive ? (
                      <Link key={c.slug} href={`/cases/${c.slug}`}>
                        {cardBody}
                      </Link>
                    ) : (
                      <div key={c.slug}>{cardBody}</div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

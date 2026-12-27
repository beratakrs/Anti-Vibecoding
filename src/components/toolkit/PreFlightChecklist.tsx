"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Check,
  CheckSquare,
  Copy,
  Layers,
  Rocket,
  RotateCcw,
  ShieldCheck,
  Square,
} from "lucide-react";
import { PREFLIGHT_GROUPS, PREFLIGHT_ITEMS } from "@/data/preflightChecklist";

const STORAGE_KEY = "anti-vibecoding:preflight:v1";

export function PreFlightChecklist() {
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setCheckedIds(parsed);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleItem = (id: string) => {
    setCheckedIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const resetAll = () => {
    setCheckedIds([]);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const copyPrompt = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Ignore
    }
  };

  const totalCount = PREFLIGHT_ITEMS.length;
  const doneCount = checkedIds.length;
  const readinessPercent = Math.round((doneCount / totalCount) * 100);
  const allReady = doneCount === totalCount;

  return (
    <div className="space-y-6">
      {/* Readiness Header */}
      <div className="rounded-2xl border border-slate-400/15 bg-gradient-to-br from-[#111D34] via-[#0F182C] to-[#0B1120] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/12 px-3 py-0.5 text-[11px] font-semibold text-emerald-200">
              <Rocket className="h-3.5 w-3.5" />
              Canlıya Çıkış Öncesi Uçuş Kontrolü (Pre-Flight)
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-100">
              Projeni Vercel&apos;e Atmadan Önce 12 Kritik Kontrol
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
              Kendi vibecoding projeni canlıya almadan önce her maddeyi kontrol et. Emin
              olmadığın maddenin yanındaki tek tuşla AI&apos;a denetim prompt&apos;u kopyala
              veya 3 dakikalık görsel dersini aç.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right">
              <div className="font-mono text-2xl font-bold text-emerald-300">
                %{readinessPercent}
              </div>
              <div className="text-[11px] text-slate-400">
                {doneCount} / {totalCount} kontrol
              </div>
            </div>
            {doneCount > 0 && (
              <button
                type="button"
                onClick={resetAll}
                title="Listeyi Sıfırla"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-400/20 bg-[#0A1020] px-3 py-2 text-xs text-slate-400 hover:text-rose-200 hover:border-rose-400/40 cursor-pointer transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Sıfırla
              </button>
            )}
          </div>
        </div>

        <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              allReady
                ? "bg-emerald-400"
                : "bg-gradient-to-r from-sky-400 via-indigo-400 to-emerald-400"
            }`}
            style={{ width: `${Math.max(readinessPercent, doneCount > 0 ? 4 : 0)}%` }}
          />
        </div>

        {allReady && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/12 px-4 py-2.5 text-xs font-semibold text-emerald-200">
            <ShieldCheck className="h-4 w-4 text-emerald-300" />
            Uçuşa Hazırsın! Tüm kritik güvenlik, yetki ve ölçek kontrolleri onaylandı.
          </div>
        )}
      </div>

      {/* Grouped Checklist */}
      <div className="space-y-6">
        {PREFLIGHT_GROUPS.map((group) => {
          const groupItems = PREFLIGHT_ITEMS.filter((i) => i.group === group.id);
          const groupDone = groupItems.filter((i) => checkedIds.includes(i.id)).length;

          return (
            <section key={group.id} className="space-y-3">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-100">
                    {group.title}
                  </h3>
                  <p className="text-xs text-slate-400">{group.subtitle}</p>
                </div>
                <span className="font-mono text-[11px] text-slate-400">
                  {groupDone}/{groupItems.length} tamam
                </span>
              </div>

              <div className="space-y-2.5">
                {groupItems.map((item) => {
                  const isChecked = checkedIds.includes(item.id);
                  const isCopied = copiedId === item.id;

                  return (
                    <div
                      key={item.id}
                      className={`rounded-2xl border p-4 transition-all ${
                        isChecked
                          ? "border-emerald-400/35 bg-emerald-500/8"
                          : "border-slate-400/15 bg-[#111B30]"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          onClick={() => toggleItem(item.id)}
                          aria-label={item.title}
                          className="mt-0.5 shrink-0 text-sky-300 hover:text-emerald-300 cursor-pointer transition-colors"
                        >
                          {isChecked ? (
                            <CheckSquare className="h-5 w-5 text-emerald-400" />
                          ) : (
                            <Square className="h-5 w-5 text-slate-500" />
                          )}
                        </button>

                        <div className="flex-1 min-w-0 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => toggleItem(item.id)}
                              className={`text-left text-xs sm:text-sm font-semibold cursor-pointer ${
                                isChecked
                                  ? "text-emerald-200 line-through opacity-85"
                                  : "text-slate-100"
                              }`}
                            >
                              {item.title}
                            </button>
                            <span
                              className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                                item.severity === "kritik"
                                  ? "border-rose-400/40 bg-rose-500/12 text-rose-200"
                                  : item.severity === "yuksek"
                                  ? "border-amber-400/40 bg-amber-500/12 text-amber-200"
                                  : "border-sky-400/35 bg-sky-500/12 text-sky-200"
                              }`}
                            >
                              {item.severity}
                            </span>
                          </div>

                          <p className="text-xs leading-relaxed text-slate-400">
                            {item.whyItMatters}
                          </p>

                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => copyPrompt(item.id, item.quickAuditPrompt)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-400/35 bg-indigo-500/12 px-2.5 py-1 text-[11px] font-semibold text-indigo-200 hover:bg-indigo-500/25 cursor-pointer transition-colors"
                            >
                              {isCopied ? (
                                <>
                                  <Check className="h-3 w-3 text-emerald-300" />
                                  AI Denetim Prompt&apos;u Kopyalandı
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" />
                                  AI&apos;a Denetlet (Prompt Kopyala)
                                </>
                              )}
                            </button>

                            {item.lessonSlug && (
                              <Link
                                href={`/learn/${item.lessonSlug}`}
                                className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-200 hover:bg-emerald-500/20 transition-colors"
                              >
                                <BookOpen className="h-3 w-3" />
                                3 dk Öğren
                              </Link>
                            )}

                            {item.caseSlug && (
                              <Link
                                href={`/cases/${item.caseSlug}`}
                                className="inline-flex items-center gap-1 rounded-lg border border-sky-400/30 bg-sky-500/10 px-2.5 py-1 text-[11px] font-medium text-sky-200 hover:bg-sky-500/20 transition-colors"
                              >
                                <Layers className="h-3 w-3" />
                                Canlı Vaka
                              </Link>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

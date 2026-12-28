"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Copy, RotateCcw } from "lucide-react";
import { PREFLIGHT_GROUPS, PREFLIGHT_ITEMS } from "@/data/preflightChecklist";
import { sectionLabel } from "@/components/ui/styles";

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
      // Ignore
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
  const percent = Math.round((doneCount / totalCount) * 100);

  return (
    <div className="space-y-8">
      {/* Minimal Progress Bar */}
      <div className="space-y-2.5 border-b border-white/[0.07] pb-5">
        <div className="flex items-center justify-between gap-3 text-[12.5px]">
          <span className="font-mono text-slate-300">
            Hazırlık: %{percent} ({doneCount}/{totalCount})
          </span>
          {doneCount > 0 && (
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex cursor-pointer items-center gap-1 text-[12px] text-slate-500 hover:text-slate-200"
            >
              <RotateCcw className="h-3 w-3" />
              Sıfırla
            </button>
          )}
        </div>
        <div className="h-px w-full bg-white/[0.08]">
          <div
            className={`h-px transition-all duration-300 ${
              doneCount === totalCount ? "bg-emerald-400" : "bg-slate-200"
            }`}
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      {/* Grouped Checklist Rows */}
      <div className="space-y-8">
        {PREFLIGHT_GROUPS.map((group) => {
          const groupItems = PREFLIGHT_ITEMS.filter((i) => i.group === group.id);
          return (
            <section key={group.id} className="space-y-3">
              <div>
                <h2 className={sectionLabel}>{group.title}</h2>
                <p className="mt-1 text-[12.5px] text-slate-500">
                  {group.subtitle}
                </p>
              </div>

              <div className="divide-y divide-white/[0.06] border-y border-white/[0.06]">
                {groupItems.map((item) => {
                  const isChecked = checkedIds.includes(item.id);
                  const isCopied = copiedId === item.id;

                  return (
                    <div key={item.id} className="flex items-start gap-3 py-3.5">
                      <button
                        type="button"
                        onClick={() => toggleItem(item.id)}
                        aria-label={item.title}
                        className={`mt-0.5 flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded border transition-colors ${
                          isChecked
                            ? "border-emerald-500/70 bg-emerald-500/15 text-emerald-400"
                            : "border-white/20 hover:border-white/40"
                        }`}
                      >
                        {isChecked && <Check className="h-3 w-3" />}
                      </button>

                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => toggleItem(item.id)}
                            className={`cursor-pointer text-left text-[13.5px] font-medium ${
                              isChecked
                                ? "text-slate-500 line-through"
                                : "text-slate-200"
                            }`}
                          >
                            {item.title}
                          </button>
                          <span className="font-mono text-[10.5px] uppercase text-slate-500">
                            {item.severity}
                          </span>
                        </div>

                        <p className="text-[12.5px] leading-relaxed text-slate-500">
                          {item.whyItMatters}
                        </p>

                        <div className="flex flex-wrap items-center gap-4 pt-0.5 text-[12px]">
                          <button
                            type="button"
                            onClick={() =>
                              copyPrompt(item.id, item.quickAuditPrompt)
                            }
                            className="inline-flex cursor-pointer items-center gap-1 text-slate-400 hover:text-slate-100"
                          >
                            {isCopied ? (
                              <>
                                <Check className="h-3 w-3 text-emerald-400" />
                                Prompt kopyalandı
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                AI denetim prompt&apos;u
                              </>
                            )}
                          </button>

                          {item.lessonSlug && (
                            <Link
                              href={`/learn/${item.lessonSlug}`}
                              className="text-slate-500 hover:text-slate-200"
                            >
                              Ders →
                            </Link>
                          )}

                          {item.caseSlug && (
                            <Link
                              href={`/cases/${item.caseSlug}`}
                              className="text-slate-500 hover:text-slate-200"
                            >
                              Vaka →
                            </Link>
                          )}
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

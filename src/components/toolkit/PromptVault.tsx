"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Check, Copy, Download, Lock } from "lucide-react";
import { getAllCaseScenarios } from "@/data/cases";
import { LESSONS, LESSON_TRACK_MAP } from "@/data/lessons";
import { useUnifiedProgress } from "@/hooks/useUnifiedProgress";
import { primaryButton, secondaryButton } from "@/components/ui/styles";

interface VaultPromptItem {
  id: string;
  sourceType: "case" | "lesson";
  code: string;
  title: string;
  categoryLabel: string;
  promptText: string;
  href: string;
  unlocked: boolean;
}

export function PromptVault() {
  const { cases: caseProgress, lessons: lessonProgress } = useUnifiedProgress();
  const [filterMode, setFilterMode] = useState<
    "all" | "unlocked" | "case" | "lesson"
  >("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedBundle, setCopiedBundle] = useState(false);

  const items = useMemo<VaultPromptItem[]>(() => {
    const caseItems: VaultPromptItem[] = getAllCaseScenarios().map((c) => ({
      id: `case:${c.slug}`,
      sourceType: "case",
      code: c.code,
      title: c.title,
      categoryLabel: c.category,
      promptText: c.postMortem.aiAuditPrompt,
      href: `/cases/${c.slug}`,
      unlocked: caseProgress.completedSlugs.includes(c.slug),
    }));

    const lessonItems: VaultPromptItem[] = LESSONS.filter(
      (l) => l.availability === "active" && l.codeRadar?.aiPromptTip
    ).map((l) => ({
      id: `lesson:${l.slug}`,
      sourceType: "lesson",
      code: l.code,
      title: l.title,
      categoryLabel: LESSON_TRACK_MAP[l.track].shortTitle,
      promptText: l.codeRadar!.aiPromptTip,
      href: `/learn/${l.slug}`,
      unlocked: lessonProgress.completedSlugs.includes(l.slug),
    }));

    return [...caseItems, ...lessonItems];
  }, [caseProgress.completedSlugs, lessonProgress.completedSlugs]);

  const unlockedItems = items.filter((i) => i.unlocked);
  const visibleItems = items.filter((item) => {
    if (filterMode === "unlocked") return item.unlocked;
    if (filterMode === "case") return item.sourceType === "case";
    if (filterMode === "lesson") return item.sourceType === "lesson";
    return true;
  });

  const buildMasterRulesMarkdown = () => {
    const sourceList = unlockedItems.length > 0 ? unlockedItems : items.slice(0, 5);
    const header =
      unlockedItems.length > 0
        ? `# Anti-Vibecoding Mimari Denetim Kuralları (${unlockedItems.length} Açık Kural)\n# Cursor (.cursorrules) veya Claude (CLAUDE.md) kök dizinine yapıştır.\n\n`
        : `# Anti-Vibecoding Başlangıç Denetim Kuralları (Örnek Paket)\n\n`;

    const body = sourceList
      .map(
        (item, idx) =>
          `## ${idx + 1}. [${item.code}] ${item.title} (${item.categoryLabel})\n${item.promptText}`
      )
      .join("\n\n---\n\n");

    return header + body + "\n";
  };

  const copySingle = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Ignore
    }
  };

  const copyMasterBundle = async () => {
    try {
      await navigator.clipboard.writeText(buildMasterRulesMarkdown());
      setCopiedBundle(true);
      setTimeout(() => setCopiedBundle(false), 2200);
    } catch {
      // Ignore
    }
  };

  const downloadMasterFile = () => {
    const content = buildMasterRulesMarkdown();
    const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "anti-vibecoding-rules.md";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Quiet Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.07] pb-5">
        <div className="space-y-1">
          <div className="font-mono text-[12px] text-slate-400">
            {unlockedItems.length} / {items.length} kural açık
          </div>
          <p className="text-[13px] text-slate-500">
            Çözdüğün her vaka ve bitirdiğin her ders yeni bir denetim kuralının kilidini açar.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={copyMasterBundle}
            className={primaryButton}
          >
            {copiedBundle ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Kopyalandı
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                {unlockedItems.length > 0
                  ? `${unlockedItems.length} kuralı kopyala`
                  : "Başlangıç paketini kopyala"}
              </>
            )}
          </button>
          <button
            type="button"
            onClick={downloadMasterFile}
            className={secondaryButton}
          >
            <Download className="h-3.5 w-3.5" />
            .md indir
          </button>
        </div>
      </div>

      {/* Filter Row */}
      <div className="flex flex-wrap items-center gap-1 text-[12px]">
        {(
          [
            { id: "all", label: `Tümü (${items.length})` },
            { id: "unlocked", label: `Açık (${unlockedItems.length})` },
            {
              id: "case",
              label: `Vakalar (${items.filter((i) => i.sourceType === "case").length})`,
            },
            {
              id: "lesson",
              label: `Dersler (${items.filter((i) => i.sourceType === "lesson").length})`,
            },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterMode(tab.id)}
            className={`cursor-pointer rounded px-2.5 py-1 transition-colors ${
              filterMode === tab.id
                ? "bg-white/[0.08] text-slate-100"
                : "text-slate-500 hover:text-slate-300"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Prompt Rows */}
      {visibleItems.length === 0 ? (
        <p className="py-8 text-[13px] text-slate-500">
          Henüz açık kuralın yok.{" "}
          <Link
            href="/learn/tarayici-vs-sunucu"
            className="text-slate-200 underline decoration-white/20 underline-offset-4"
          >
            İlk dersi başlat →
          </Link>
        </p>
      ) : (
        <div className="divide-y divide-white/[0.06] border-y border-white/[0.06]">
          {visibleItems.map((item) => {
            const isCopied = copiedId === item.id;
            return (
              <div key={item.id} className="space-y-2.5 py-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <span className="font-mono text-[11px] text-slate-500">
                      {item.code}
                    </span>
                    <h3 className="text-[14px] font-medium text-slate-200">
                      {item.title}
                    </h3>
                    <span className="text-[11px] text-slate-600">
                      {item.categoryLabel}
                    </span>
                  </div>

                  {item.unlocked ? (
                    <button
                      type="button"
                      onClick={() => copySingle(item.id, item.promptText)}
                      className="inline-flex cursor-pointer items-center gap-1 text-[12px] text-slate-400 hover:text-slate-100"
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          Kopyalandı
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Kopyala
                        </>
                      )}
                    </button>
                  ) : (
                    <Link
                      href={item.href}
                      className="inline-flex items-center gap-1.5 text-[12px] text-slate-400 underline decoration-white/15 underline-offset-4 hover:text-slate-100"
                    >
                      <Lock className="h-3 w-3" />
                      {item.sourceType === "case"
                        ? "Vakayı çöz & aç →"
                        : "Dersi bitir & aç →"}
                    </Link>
                  )}
                </div>

                {item.unlocked && (
                  <pre className="overflow-x-auto rounded border border-white/[0.06] bg-[#080D19] p-3 font-mono text-[11.5px] leading-relaxed text-slate-300 whitespace-pre-wrap">
                    {item.promptText}
                  </pre>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

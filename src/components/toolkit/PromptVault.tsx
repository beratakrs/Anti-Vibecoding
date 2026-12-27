"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  Download,
  KeyRound,
  Layers,
  Lock,
  Sparkles,
  Unlock,
} from "lucide-react";
import { getAllCaseScenarios } from "@/data/cases";
import { LESSONS, LESSON_TRACK_MAP } from "@/data/lessons";
import { useUnifiedProgress } from "@/hooks/useUnifiedProgress";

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
  const [filterMode, setFilterMode] = useState<"all" | "unlocked" | "case" | "lesson">("all");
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
        ? `# Anti-Vibecoding Mimari Denetim Kuralları (${unlockedItems.length} Açık Kural)\n# Cursor (.cursorrules) veya Claude (CLAUDE.md) projenin kök dizinine yapıştır.\n\n`
        : `# Anti-Vibecoding Başlangıç Denetim Kuralları (Örnek Paket)\n# Daha fazla kural açmak için /cases ve /learn modüllerini tamamla.\n\n`;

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
      // Ignore clipboard errors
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
      {/* Top Vault Banner */}
      <div className="rounded-2xl border border-indigo-400/25 bg-gradient-to-br from-[#131E38] via-[#10182E] to-[#0B1120] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/35 bg-indigo-500/15 px-3 py-0.5 text-[11px] font-semibold text-indigo-200">
            <KeyRound className="h-3.5 w-3.5" />
            Açılan Denetim Kuralları: {unlockedItems.length} / {items.length}
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-100">
            AI Denetim Prompt Kasası (.cursorrules / CLAUDE.md)
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            Çözdüğün her vaka ve bitirdiğin her görsel dersle yeni bir mimari denetim
            prompt&apos;unun kilidi açılır. Açtığın tüm kuralları tek tıkla kopyalayıp
            kendi Cursor veya Claude projene yapıştırabilirsin.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={copyMasterBundle}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-400 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-sky-300 transition-colors cursor-pointer"
          >
            {copiedBundle ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Tüm Kurallar Kopyalandı!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                {unlockedItems.length > 0
                  ? `${unlockedItems.length} Açık Kuralı Kopyala`
                  : "Başlangıç Paketini Kopyala"}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={downloadMasterFile}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-400/25 bg-[#0D1528] px-3.5 py-2.5 text-xs font-semibold text-slate-200 hover:border-sky-400/45 transition-colors cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            .md İndir
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: "all", label: `Tümü (${items.length})` },
            { id: "unlocked", label: `Kilidi Açık (${unlockedItems.length})` },
            {
              id: "case",
              label: `Vaka Prompt'ları (${items.filter((i) => i.sourceType === "case").length})`,
            },
            {
              id: "lesson",
              label: `Ders İpuçları (${items.filter((i) => i.sourceType === "lesson").length})`,
            },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterMode(tab.id)}
            className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              filterMode === tab.id
                ? "border-sky-400/50 bg-sky-500/15 text-sky-100"
                : "border-slate-400/15 bg-[#0D1528] text-slate-400 hover:text-slate-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Prompt Cards Grid */}
      {visibleItems.length === 0 ? (
        <div className="rounded-2xl border border-slate-400/15 bg-[#10182B] p-10 text-center space-y-3">
          <Sparkles className="h-6 w-6 text-sky-300 mx-auto" />
          <p className="text-sm text-slate-200 font-medium">
            Henüz kilidi açılmış kuralın yok!
          </p>
          <p className="text-xs text-slate-400">
            İlk görsel dersini veya başlangıç vakanı 3 dakikada tamamladığında prompt
            kasan otomatik olarak dolmaya başlar.
          </p>
          <Link
            href="/learn/tarayici-vs-sunucu"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-300"
          >
            İlk Dersi Başlat (3 dk)
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {visibleItems.map((item) => {
            const isCopied = copiedId === item.id;
            return (
              <div
                key={item.id}
                className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-all ${
                  item.unlocked
                    ? "border-emerald-400/30 bg-[#111D33]"
                    : "border-slate-400/15 bg-[#0E1629]/85"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-sky-300">
                        {item.sourceType === "case" ? (
                          <Layers className="h-3 w-3" />
                        ) : (
                          <BookOpen className="h-3 w-3 text-emerald-300" />
                        )}
                        {item.code}
                      </span>
                      <span className="rounded-md border border-slate-400/20 bg-[#0A1020] px-2 py-0.5 text-[10px] text-slate-300">
                        {item.categoryLabel}
                      </span>
                    </div>

                    {item.unlocked ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                        <Unlock className="h-3 w-3" />
                        Kilit Açık
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-2.5 py-0.5 text-[10px] font-medium text-slate-400">
                        <Lock className="h-3 w-3" />
                        Kilitli
                      </span>
                    )}
                  </div>

                  <h3 className="text-sm font-bold text-slate-100">{item.title}</h3>

                  {item.unlocked ? (
                    <pre className="rounded-xl border border-slate-400/15 bg-[#080E1C] p-3.5 font-mono text-[11px] leading-relaxed text-slate-200 whitespace-pre-wrap">
                      {item.promptText}
                    </pre>
                  ) : (
                    <div className="relative rounded-xl border border-slate-400/12 bg-[#080E1C] p-3.5 overflow-hidden">
                      <pre className="font-mono text-[11px] leading-relaxed text-slate-500 whitespace-pre-wrap blur-[3px] select-none pointer-events-none">
                        {item.promptText}
                      </pre>
                      <div className="absolute inset-0 flex items-center justify-center bg-[#080E1C]/50">
                        <Link
                          href={item.href}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-sky-400/45 bg-[#111B30] px-3.5 py-2 text-xs font-semibold text-sky-200 hover:bg-sky-400 hover:text-slate-950 transition-colors"
                        >
                          <Lock className="h-3.5 w-3.5" />
                          {item.sourceType === "case"
                            ? "Vakayı Çöz & Kilidi Aç"
                            : "Dersi Bitir & Kilidi Aç"}
                        </Link>
                      </div>
                    </div>
                  )}
                </div>

                {item.unlocked && (
                  <div className="flex items-center justify-between pt-2 border-t border-slate-400/10">
                    <Link
                      href={item.href}
                      className="text-[11px] text-slate-400 hover:text-sky-300 transition-colors"
                    >
                      Kaynağa Git →
                    </Link>
                    <button
                      type="button"
                      onClick={() => copySingle(item.id, item.promptText)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/35 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-100 hover:bg-sky-500/25 cursor-pointer transition-colors"
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-300" />
                          Kopyalandı
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Prompt&apos;u Kopyala
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

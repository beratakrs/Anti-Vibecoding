"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  XCircle,
  Copy,
  Check,
  Wrench,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  Bot,
  Trophy,
} from "lucide-react";
import type {
  CaseScenario,
  DirectAiOption,
  FixOption,
  RankTier,
  SimulatorStage,
} from "@/types/case";

interface AuditFixPanelProps {
  scenario: CaseScenario;
  stage: SimulatorStage;
  selectedFixId: string | null;
  wrongFixMessage: string | null;
  selectedAiOptionId: string | null;
  wrongAiMessage: string | null;
  earnedXp: number;
  bonusXp: number;
  rankedUpTo: RankTier | null;
  onSelectFix: (option: FixOption) => void;
  onRetest: () => void;
  onSelectAiOption: (option: DirectAiOption) => void;
}

export function AuditFixPanel({
  scenario,
  stage,
  selectedFixId,
  wrongFixMessage,
  selectedAiOptionId,
  wrongAiMessage,
  earnedXp,
  bonusXp,
  rankedUpTo,
  onSelectFix,
  onRetest,
  onSelectAiOption,
}: AuditFixPanelProps) {
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(scenario.postMortem.aiAuditPrompt);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2200);
    } catch {
      // Ignore clipboard failures
    }
  };

  // Completed state -> XP Awarded + Post-Mortem + Copyable AI Audit Prompt
  if (stage === "completed") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-emerald-400/35 bg-gradient-to-br from-[#0F2329] via-[#111C31] to-[#11182B] p-5 space-y-4"
      >
        {rankedUpTo && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/45 bg-amber-500/15 px-4 py-2.5 text-xs text-amber-100">
            <div className="flex items-center gap-2 font-semibold">
              <Trophy className="h-4 w-4 text-amber-300" />
              <span>
                RÜTBE ATLADIN! Yeni unvanın: L{rankedUpTo.level} · {rankedUpTo.title}
              </span>
            </div>
            <Link
              href="/profile"
              className="text-[11px] font-semibold text-amber-200 underline underline-offset-2 hover:text-white"
            >
              Mimar Karneni Gör →
            </Link>
          </div>
        )}

        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                Vaka Tamamlandı
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-amber-200">
                <Trophy className="h-3 w-3" />+
                {earnedXp > 0 ? earnedXp : scenario.xpReward} XP
              </span>
              {bonusXp > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full border border-sky-400/40 bg-sky-500/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-sky-200">
                  ★ Sıfır Hata Bonusu (+{bonusXp} XP)
                </span>
              )}
            </div>
            <h3 className="text-base font-semibold text-slate-100">
              {scenario.postMortem.headline}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/profile"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-500/30 bg-[#0B1120]/80 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-400/40 transition-colors"
            >
              Karnem
            </Link>
            <Link
              href="/cases"
              className="inline-flex items-center gap-1.5 rounded-xl border border-sky-400/35 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-200 hover:bg-sky-500/25 transition-colors"
            >
              Sıradaki Vaka
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl border border-slate-400/15 bg-[#0B1120]/70 p-3.5 space-y-1.5">
            <div className="font-semibold text-rose-300">AI Neden Hata Yaptı?</div>
            <p className="leading-relaxed text-slate-300">
              {scenario.postMortem.whatWentWrong}
            </p>
          </div>
          <div className="rounded-xl border border-slate-400/15 bg-[#0B1120]/70 p-3.5 space-y-1.5">
            <div className="font-semibold text-emerald-300">Mimarın Kuralı</div>
            <p className="leading-relaxed text-slate-300">
              {scenario.postMortem.architecturalRule}
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Canlıya Almadan Önce Denetim Listesi
          </div>
          <ul className="space-y-1.5">
            {scenario.postMortem.checklist.map((item) => (
              <li key={item} className="flex items-start gap-2 text-xs text-slate-200">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-indigo-400/30 bg-[#0B1120]/90 p-3.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              Kendi Projen İçin Kopyalanabilir AI Denetim Prompt&apos;u
            </div>
            <button
              type="button"
              onClick={handleCopyPrompt}
              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-400/35 bg-indigo-500/15 px-2.5 py-1 text-[11px] font-medium text-indigo-200 hover:bg-indigo-500/25 transition-colors cursor-pointer"
            >
              {copiedPrompt ? (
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
          <pre className="whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-slate-300">
            {scenario.postMortem.aiAuditPrompt}
          </pre>
        </div>
      </motion.div>
    );
  }

  // Step 4: Direct AI Challenge (after architectural fix is verified)
  if (stage === "fix_verified") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-indigo-400/40 bg-[#121B33] p-4 space-y-3.5"
      >
        <div className="flex items-start gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300 border border-indigo-400/35">
            <Bot className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-slate-100">
              {scenario.directAiChallenge.question}
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {scenario.directAiChallenge.subtitle}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {scenario.directAiChallenge.options.map((option) => {
            const isSelected = selectedAiOptionId === option.id;
            const isWrong = isSelected && !option.isCorrect;

            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onSelectAiOption(option)}
                className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                  isWrong
                    ? "border-rose-400/55 bg-rose-500/10"
                    : "border-slate-400/15 bg-[#0B1222] hover:border-indigo-400/45 hover:bg-[#131E38]"
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-100">
                      {option.label}
                    </span>
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300 border border-slate-600/30">
                      {option.toneBadge}
                    </span>
                  </div>
                  <p className="rounded-lg border border-slate-400/10 bg-[#080E1B] p-2.5 font-mono text-[11px] leading-relaxed text-slate-300">
                    {option.promptText}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {wrongAiMessage && (
          <div className="flex items-start gap-2.5 rounded-xl border border-rose-400/35 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
            <XCircle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
            <span>{wrongAiMessage}</span>
          </div>
        )}
      </motion.div>
    );
  }

  // Step 3: Architectural Audit & Fix Selection
  if (stage !== "evidence_found" && stage !== "fix_applied" && stage !== "running_fixed") {
    return null;
  }

  const chosenOption = scenario.fixOptions.find((o) => o.id === selectedFixId);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-sky-400/30 bg-[#111B30]/95 p-4 space-y-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-500/15 text-sky-300 border border-sky-400/30">
            <Wrench className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-slate-100">
              Adım 3 — Mimari Düzeltmeyi Seç (Kod Denetimi)
            </h3>
            <p className="text-[11px] text-slate-400">
              Kanıtı yakaladın:{" "}
              <span className="font-mono text-rose-300">
                {scenario.evidencePrompt.foundLabel}
              </span>
              . Şimdi doğru mimari çözümü seç.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {scenario.fixOptions.map((option) => {
          const isSelected = selectedFixId === option.id;
          const isCorrectSelected = isSelected && option.isCorrect;
          const isWrongSelected = isSelected && !option.isCorrect;

          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onSelectFix(option)}
              className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                isCorrectSelected
                  ? "border-emerald-400/60 bg-emerald-500/10 ring-1 ring-emerald-400/40"
                  : isWrongSelected
                  ? "border-rose-400/55 bg-rose-500/10"
                  : "border-slate-400/15 bg-[#0C1425] hover:border-sky-400/40 hover:bg-[#131F38]"
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded bg-slate-800/90 px-2 py-0.5 text-[10px] font-medium text-slate-300 border border-slate-600/30">
                    {option.badge}
                  </span>
                  {isCorrectSelected && (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  )}
                  {isWrongSelected && <XCircle className="h-4 w-4 text-rose-400" />}
                </div>
                <div className="text-xs font-semibold text-slate-100 leading-snug">
                  {option.title}
                </div>
                <p className="text-[11px] leading-relaxed text-slate-400">
                  {option.subtitle}
                </p>
              </div>

              <pre className="mt-3 overflow-x-auto rounded-lg border border-slate-400/12 bg-[#080E1B] p-2 font-mono text-[10px] leading-relaxed text-slate-300">
                {option.codePreview}
              </pre>
            </button>
          );
        })}
      </div>

      {wrongFixMessage && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-400/35 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
          <XCircle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
          <span>{wrongFixMessage}</span>
        </div>
      )}

      {stage === "fix_applied" && chosenOption?.correctFeedback && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-400/40 bg-emerald-500/12 px-4 py-3">
          <div className="flex items-start gap-2.5 text-xs text-emerald-100 max-w-2xl">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
            <span>{chosenOption.correctFeedback}</span>
          </div>
          <button
            type="button"
            onClick={onRetest}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-300 transition-colors cursor-pointer"
          >
            Güvenli Akışı Test Et
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </motion.div>
  );
}

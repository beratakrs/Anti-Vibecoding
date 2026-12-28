"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Copy, ArrowRight, X } from "lucide-react";
import type {
  CaseScenario,
  DirectAiOption,
  FixOption,
  RankTier,
  SimulatorStage,
} from "@/types/case";
import {
  primaryButton,
  secondaryButton,
  sectionLabel,
} from "@/components/ui/styles";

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

  // Completed -> Quiet Incident Post-Mortem Report
  if (stage === "completed") {
    return (
      <section className="rounded-lg border border-white/[0.1] bg-[#0F1729] divide-y divide-white/[0.06]">
        {rankedUpTo && (
          <div className="flex flex-wrap items-center justify-between gap-2 bg-[#131E34] px-4 py-2.5 text-[12px]">
            <span className="text-slate-200">
              Yeni rütbe: <strong className="font-mono">L{rankedUpTo.level}</strong>{" "}
              {rankedUpTo.title}
            </span>
            <Link
              href="/profile"
              className="text-slate-400 underline decoration-white/20 underline-offset-4 hover:text-slate-100"
            >
              Mimar karnesi →
            </Link>
          </div>
        )}

        <div className="flex flex-wrap items-start justify-between gap-4 p-5">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
              <span className="text-emerald-400">✓ Tamamlandı</span>
              <span className="text-slate-400">
                +{earnedXp > 0 ? earnedXp : scenario.xpReward} XP
              </span>
              {bonusXp > 0 && (
                <span className="text-slate-400">
                  (sıfır hata +{bonusXp} XP)
                </span>
              )}
            </div>
            <h3 className="text-[16px] font-semibold tracking-tight text-slate-100">
              {scenario.postMortem.headline}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/profile" className={secondaryButton}>
              Karnem
            </Link>
            <Link href="/cases" className={primaryButton}>
              Sıradaki vaka
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 divide-y divide-white/[0.06] md:grid-cols-2 md:divide-x md:divide-y-0">
          <div className="p-4 space-y-1.5">
            <div className={sectionLabel}>AI neden hata yaptı</div>
            <p className="text-[13px] leading-relaxed text-slate-300">
              {scenario.postMortem.whatWentWrong}
            </p>
          </div>
          <div className="p-4 space-y-1.5">
            <div className={sectionLabel}>Mimar kuralı</div>
            <p className="text-[13px] leading-relaxed text-slate-300">
              {scenario.postMortem.architecturalRule}
            </p>
          </div>
        </div>

        <div className="p-4 space-y-2">
          <div className={sectionLabel}>Denetim listesi</div>
          <ul className="space-y-1.5 text-[13px] text-slate-300">
            {scenario.postMortem.checklist.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-emerald-400/80" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className={sectionLabel}>
              Kopyalanabilir AI denetim prompt&apos;u
            </span>
            <button
              type="button"
              onClick={handleCopyPrompt}
              className={secondaryButton}
            >
              {copiedPrompt ? (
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
          </div>
          <pre className="overflow-x-auto rounded border border-white/[0.07] bg-[#080D19] p-3 font-mono text-[11.5px] leading-relaxed text-slate-300 whitespace-pre-wrap">
            {scenario.postMortem.aiAuditPrompt}
          </pre>
        </div>
      </section>
    );
  }

  // Step 4: Direct AI Challenge
  if (stage === "fix_verified") {
    return (
      <section className="rounded-lg border border-white/20 bg-[#0F1729] overflow-hidden">
        <div className="border-b border-white/[0.06] px-4 py-3">
          <div className={sectionLabel}>Adım 04 · AI&apos;a görev ver</div>
          <h3 className="mt-1 text-[14px] font-medium text-slate-100">
            {scenario.directAiChallenge.subtitle}
          </h3>
        </div>

        <div className="divide-y divide-white/[0.06]">
          {scenario.directAiChallenge.options.map((option) => {
            const isSelected = selectedAiOptionId === option.id;
            const isWrong = isSelected && !option.isCorrect;

            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onSelectAiOption(option)}
                className={`flex w-full cursor-pointer items-start gap-3 px-4 py-3.5 text-left transition-colors ${
                  isWrong ? "bg-rose-500/[0.07]" : "hover:bg-white/[0.025]"
                }`}
              >
                <span
                  className={`mt-1 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border ${
                    isWrong ? "border-rose-400 text-rose-400" : "border-white/20"
                  }`}
                >
                  {isWrong && <X className="h-2.5 w-2.5" />}
                </span>
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[13px] font-medium text-slate-200">
                      {option.label}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500">
                      {option.toneBadge}
                    </span>
                  </div>
                  <p className="rounded border border-white/[0.06] bg-[#080D19] px-3 py-2 font-mono text-[11.5px] leading-relaxed text-slate-300">
                    {option.promptText}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {wrongAiMessage && (
          <div className="border-t border-white/[0.06] px-4 py-3">
            <p className="border-l-2 border-rose-500/70 pl-3 text-[12.5px] text-rose-200/90">
              {wrongAiMessage}
            </p>
          </div>
        )}
      </section>
    );
  }

  // Step 3: Architectural Audit & Fix Selection
  if (
    stage !== "evidence_found" &&
    stage !== "fix_applied" &&
    stage !== "running_fixed"
  ) {
    return null;
  }

  const chosenOption = scenario.fixOptions.find((o) => o.id === selectedFixId);

  return (
    <section className="rounded-lg border border-white/20 bg-[#0F1729] overflow-hidden">
      <div className="border-b border-white/[0.06] px-4 py-3">
        <div className={sectionLabel}>Adım 03 · Mimari düzeltmeyi seç</div>
        <p className="mt-1 text-[12.5px] text-slate-400">
          Yakalanan kanıt:{" "}
          <span className="font-mono text-rose-300/90">
            {scenario.evidencePrompt.foundLabel}
          </span>
        </p>
      </div>

      <div className="divide-y divide-white/[0.06]">
        {scenario.fixOptions.map((option) => {
          const isSelected = selectedFixId === option.id;
          const isCorrectSelected = isSelected && option.isCorrect;
          const isWrongSelected = isSelected && !option.isCorrect;

          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onSelectFix(option)}
              className={`flex w-full cursor-pointer items-start gap-3 px-4 py-3.5 text-left transition-colors ${
                isCorrectSelected
                  ? "bg-emerald-500/[0.07]"
                  : isWrongSelected
                  ? "bg-rose-500/[0.07]"
                  : "hover:bg-white/[0.025]"
              }`}
            >
              <span
                className={`mt-1 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border ${
                  isCorrectSelected
                    ? "border-emerald-400 text-emerald-400"
                    : isWrongSelected
                    ? "border-rose-400 text-rose-400"
                    : "border-white/20"
                }`}
              >
                {isCorrectSelected && <Check className="h-2.5 w-2.5" />}
                {isWrongSelected && <X className="h-2.5 w-2.5" />}
              </span>

              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-[13.5px] font-medium text-slate-100">
                    {option.title}
                  </span>
                  <span className="font-mono text-[11px] text-slate-500">
                    {option.badge}
                  </span>
                </div>
                <p className="text-[12.5px] text-slate-400">{option.subtitle}</p>
                <pre className="overflow-x-auto rounded border border-white/[0.06] bg-[#080D19] px-3 py-2 font-mono text-[11px] leading-relaxed text-slate-300">
                  {option.codePreview}
                </pre>
              </div>
            </button>
          );
        })}
      </div>

      {wrongFixMessage && (
        <div className="border-t border-white/[0.06] px-4 py-3">
          <p className="border-l-2 border-rose-500/70 pl-3 text-[12.5px] text-rose-200/90">
            {wrongFixMessage}
          </p>
        </div>
      )}

      {stage === "fix_applied" && chosenOption?.correctFeedback && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] bg-[#121C32] px-4 py-3">
          <p className="max-w-xl border-l-2 border-emerald-500/70 pl-3 text-[12.5px] text-slate-200">
            {chosenOption.correctFeedback}
          </p>
          <button
            type="button"
            onClick={onRetest}
            className={primaryButton}
          >
            Güvenli akışı test et
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </section>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { Flame } from "lucide-react";
import {
  DAILY_AUDIT_QUESTIONS,
  getDailyAuditForDate,
  getTodayDateKey,
} from "@/data/dailyAudits";
import { markTodayAuditCompleted } from "@/engine/dailyStreak";
import { useUnifiedProgress } from "@/hooks/useUnifiedProgress";
import { sectionLabel } from "@/components/ui/styles";

export function DailyAuditCard() {
  const todayKey = getTodayDateKey();
  const todayQuestion = getDailyAuditForDate(todayKey);
  const { daily } = useUnifiedProgress();

  const [practiceOffset, setPracticeOffset] = useState(0);
  const [pickedLine, setPickedLine] = useState<number | null>(null);
  const [earnedXpNow, setEarnedXpNow] = useState(0);

  const isTodayMode = practiceOffset === 0;
  const activeIndex =
    (DAILY_AUDIT_QUESTIONS.findIndex((q) => q.id === todayQuestion.id) +
      practiceOffset) %
    DAILY_AUDIT_QUESTIONS.length;
  const question = DAILY_AUDIT_QUESTIONS[activeIndex];

  const todayAlreadyCompleted = daily.completedDates.includes(todayKey);
  const isSolved =
    pickedLine === question.bugLineNumber ||
    (isTodayMode && todayAlreadyCompleted);
  const isWrongPick =
    pickedLine !== null && pickedLine !== question.bugLineNumber;

  const handleLineClick = (lineNumber: number) => {
    if (isSolved) return;
    setPickedLine(lineNumber);
    if (lineNumber === question.bugLineNumber && isTodayMode) {
      const res = markTodayAuditCompleted(question.xpReward);
      setEarnedXpNow(res.earnedXp);
    }
  };

  const nextPracticeQuestion = () => {
    setPracticeOffset((prev) => (prev + 1) % DAILY_AUDIT_QUESTIONS.length);
    setPickedLine(null);
    setEarnedXpNow(0);
  };

  return (
    <div id="daily-audit" className="scroll-mt-20">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className={sectionLabel}>
          {isTodayMode ? "Günün kod radarı" : "Antrenman radarı"}
        </h2>
        <div className="flex items-center gap-4 text-[12px] text-slate-500">
          <span className="inline-flex items-center gap-1.5 font-mono">
            <Flame className="h-3.5 w-3.5 text-slate-500" />
            {daily.currentStreak} gün seri
          </span>
          <button
            type="button"
            onClick={nextPracticeQuestion}
            className="cursor-pointer text-slate-400 transition-colors hover:text-slate-100"
          >
            Başka soru →
          </button>
        </div>
      </div>

      <div className="mt-4">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h3 className="text-[15px] font-medium text-slate-100">
            {question.title}
          </h3>
          <span className="font-mono text-[11px] text-slate-600">
            {question.code} · {question.category}
            {isTodayMode && !todayAlreadyCompleted && ` · +${question.xpReward} XP`}
          </span>
        </div>
        <p className="mt-1 text-[13px] text-slate-500">{question.prompt}</p>
      </div>

      {/* Code block */}
      <div className="mt-4 overflow-hidden rounded-md border border-white/[0.08] bg-[#080D19]">
        <div className="flex items-center justify-between border-b border-white/[0.06] px-3 py-1.5 font-mono text-[11px] text-slate-500">
          <span>{question.fileName}</span>
          <span>{isSolved ? "işaretlendi" : "hatalı satıra tıkla"}</span>
        </div>
        <div className="overflow-x-auto py-1.5 font-mono text-[12px]">
          {question.codeLines.map((line, idx) => {
            const lineNum = idx + 1;
            const isBugLine = lineNum === question.bugLineNumber;
            const isPicked = pickedLine === lineNum;

            return (
              <button
                key={lineNum}
                type="button"
                onClick={() => handleLineClick(lineNum)}
                className={`flex w-full items-start gap-3 px-3 py-[3px] text-left transition-colors ${
                  isSolved && isBugLine
                    ? "bg-emerald-500/10 text-emerald-100"
                    : isPicked && !isBugLine
                    ? "bg-rose-500/10 text-rose-100"
                    : isSolved
                    ? "cursor-default text-slate-500"
                    : "cursor-pointer text-slate-300 hover:bg-white/[0.04]"
                }`}
              >
                <span className="w-4 shrink-0 select-none text-right text-slate-600">
                  {lineNum}
                </span>
                <span className="whitespace-pre">{line || " "}</span>
              </button>
            );
          })}
        </div>
      </div>

      {isWrongPick && !isSolved && (
        <p className="mt-3 text-[13px] text-rose-300/90">
          Satır {pickedLine} değil. Güvenlik sınırını ya da veri akışını bozan satıra tekrar bak.
        </p>
      )}

      {isSolved && (
        <div className="mt-4 space-y-3 border-l border-emerald-500/50 pl-4 text-[13px]">
          <p className="text-slate-200">
            Doğru — satır {question.bugLineNumber}.
            {earnedXpNow > 0 && (
              <span className="ml-2 font-mono text-[12px] text-slate-400">
                +{earnedXpNow} XP
              </span>
            )}
          </p>
          <p className="leading-relaxed text-slate-400">{question.explanation}</p>
          <pre className="overflow-x-auto rounded border border-white/[0.06] bg-[#080D19] px-3 py-2 font-mono text-[12px] text-slate-300">
            {question.fixSnippet}
          </pre>
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-[12px]">
            {question.relatedLessonSlug && (
              <Link
                href={`/learn/${question.relatedLessonSlug}`}
                className="text-slate-400 underline decoration-white/15 underline-offset-4 hover:text-slate-100"
              >
                Konuyu öğren →
              </Link>
            )}
            {question.relatedCaseSlug && (
              <Link
                href={`/cases/${question.relatedCaseSlug}`}
                className="text-slate-400 underline decoration-white/15 underline-offset-4 hover:text-slate-100"
              >
                Vakayı çöz →
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

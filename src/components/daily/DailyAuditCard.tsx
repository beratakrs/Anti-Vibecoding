"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Flame,
  Layers,
  Radar,
  RefreshCw,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import {
  DAILY_AUDIT_QUESTIONS,
  getDailyAuditForDate,
  getTodayDateKey,
} from "@/data/dailyAudits";
import { markTodayAuditCompleted } from "@/engine/dailyStreak";
import { useUnifiedProgress } from "@/hooks/useUnifiedProgress";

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
    <section
      id="daily-audit"
      className="scroll-mt-20 rounded-2xl border border-amber-400/25 bg-gradient-to-br from-[#131C33] via-[#10182C] to-[#0B1120] p-5 sm:p-6 shadow-[0_12px_40px_rgba(2,6,23,0.45)] space-y-4"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-500/12 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-200">
              <Radar className="h-3.5 w-3.5" />
              {isTodayMode ? "Günün 60 Saniyelik Kod Radarı" : "Antrenman Radarı"}
            </span>
            <span className="rounded-md border border-slate-400/20 bg-[#0A1020] px-2 py-0.5 font-mono text-[10px] text-slate-300">
              {question.code} · {question.category}
            </span>
            {isTodayMode && !todayAlreadyCompleted && (
              <span className="rounded-md border border-emerald-400/35 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-200">
                +{question.xpReward} XP
              </span>
            )}
          </div>
          <h2 className="text-base sm:text-lg font-bold text-slate-100">
            {question.title}
          </h2>
          <p className="text-xs text-slate-400">{question.prompt}</p>
        </div>

        {/* Streak Badge + Practice Switcher */}
        <div className="flex items-center gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/35 bg-amber-500/10 px-3 py-1.5 font-mono text-xs font-semibold text-amber-200">
            <Flame className="h-4 w-4 text-amber-400" />
            <span>{daily.currentStreak} Gün Seri</span>
          </div>

          <button
            type="button"
            onClick={nextPracticeQuestion}
            title="Başka bir radar sorusu dene"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-400/20 bg-[#0C1426] px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-sky-400/40 hover:text-sky-200 cursor-pointer transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Diğer Soru
          </button>
        </div>
      </div>

      {/* Interactive Code Block */}
      <div className="rounded-xl border border-slate-400/15 bg-[#080E1C] overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-400/10 bg-[#0D1528] px-4 py-2 font-mono text-[11px] text-slate-400">
          <span>{question.fileName}</span>
          <span className="text-[10px] text-sky-300">
            {isSolved ? "✓ Hatalı satır işaretlendi" : "Hatalı satıra tıkla"}
          </span>
        </div>

        <div className="p-3 font-mono text-xs overflow-x-auto space-y-0.5">
          {question.codeLines.map((line, idx) => {
            const lineNum = idx + 1;
            const isBugLine = lineNum === question.bugLineNumber;
            const isPicked = pickedLine === lineNum;

            return (
              <button
                key={lineNum}
                type="button"
                onClick={() => handleLineClick(lineNum)}
                className={`w-full flex items-start gap-3 rounded-md px-2.5 py-1.5 text-left transition-colors ${
                  isSolved && isBugLine
                    ? "bg-emerald-500/18 border border-emerald-400/50 text-emerald-100"
                    : isPicked && !isBugLine
                    ? "bg-rose-500/18 border border-rose-400/45 text-rose-100"
                    : isSolved
                    ? "text-slate-400"
                    : "text-slate-200 hover:bg-sky-500/12 cursor-pointer"
                }`}
              >
                <span className="w-5 shrink-0 select-none text-right text-slate-500">
                  {lineNum}
                </span>
                <span className="whitespace-pre">{line}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Feedback Area */}
      {isWrongPick && !isSolved && (
        <div className="flex items-center gap-2.5 rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-100">
          <ShieldAlert className="h-4 w-4 text-rose-300 shrink-0" />
          <span>
            Satır {pickedLine} değil! Güvenlik sınırını veya veritabanı/ağ davranışını
            bozan satıra tekrar bak.
          </span>
        </div>
      )}

      {isSolved && (
        <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/10 p-4 space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 font-semibold text-emerald-200">
              <CheckCircle2 className="h-4 w-4 text-emerald-300" />
              <span>
                Tam İsabet! (Satır {question.bugLineNumber})
              </span>
            </div>
            {earnedXpNow > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-0.5 font-mono text-[11px] font-bold text-amber-200">
                <Sparkles className="h-3 w-3" />+{earnedXpNow} XP &amp; Seri Güncellendi!
              </span>
            ) : isTodayMode ? (
              <span className="font-mono text-[11px] text-emerald-300">
                Bugünün Radarı Tamamlandı ✓
              </span>
            ) : null}
          </div>

          <p className="text-slate-200 leading-relaxed">{question.explanation}</p>

          <div className="rounded-lg border border-emerald-400/25 bg-[#070C18] px-3 py-2 font-mono text-[11px] text-emerald-200 overflow-x-auto">
            <span className="text-slate-500 mr-2">Doğrusu:</span>
            {question.fixSnippet}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {question.relatedLessonSlug && (
              <Link
                href={`/learn/${question.relatedLessonSlug}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/35 bg-emerald-500/15 px-3 py-1.5 text-[11px] font-semibold text-emerald-100 hover:bg-emerald-500/25 transition-colors"
              >
                <BookOpen className="h-3.5 w-3.5" />
                Konuyu 3 dk&apos;da Öğren
              </Link>
            )}
            {question.relatedCaseSlug && (
              <Link
                href={`/cases/${question.relatedCaseSlug}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-400 px-3 py-1.5 text-[11px] font-semibold text-slate-950 hover:bg-sky-300 transition-colors"
              >
                <Layers className="h-3.5 w-3.5" />
                Tam Vakayı Çöz
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

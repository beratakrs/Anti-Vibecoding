"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Code2,
  Cpu,
  Eye,
  EyeOff,
  Flame,
  Lightbulb,
  ShieldAlert,
  Sparkles,
  Trophy,
} from "lucide-react";
import type { LessonModule } from "@/types/lesson";
import {
  LESSON_DEPTHS,
  LESSON_TRACK_MAP,
  getActiveLessons,
} from "@/data/lessons";
import { markLessonCompleted } from "@/engine/lessonProgress";
import { InteractiveVisualWidget } from "./InteractiveVisualWidget";

interface LessonPlayerProps {
  lesson: LessonModule;
}

const STEPS = [
  { id: 1, label: "Zihinsel Model", icon: Lightbulb },
  { id: 2, label: "Canlı Deney", icon: Cpu },
  { id: 3, label: "Kod Radarı", icon: Code2 },
  { id: 4, label: "Hızlı Kontrol", icon: CheckCircle2 },
] as const;

export function LessonPlayer({ lesson }: LessonPlayerProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedAnnotationId, setSelectedAnnotationId] = useState<string | null>(
    lesson.codeRadar?.annotations[0]?.id ?? null
  );
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);
  const [earnedXp, setEarnedXp] = useState(0);

  const depthMeta = LESSON_DEPTHS[lesson.depth];
  const trackMeta = LESSON_TRACK_MAP[lesson.track];
  const activeLessons = getActiveLessons();
  const currentIdx = activeLessons.findIndex((l) => l.slug === lesson.slug);
  const nextLesson =
    currentIdx >= 0 && currentIdx < activeLessons.length - 1
      ? activeLessons[currentIdx + 1]
      : null;

  const selectedOption = lesson.reflexCheck?.options.find(
    (opt) => opt.id === selectedOptionId
  );

  const handleSelectReflexOption = (optionId: string, isCorrect: boolean) => {
    setSelectedOptionId(optionId);
    if (isCorrect && !completed) {
      const result = markLessonCompleted(lesson.slug, lesson.xpReward);
      setEarnedXp(result.earnedXp);
      setCompleted(true);
    }
  };

  if (
    !lesson.analogy ||
    !lesson.visual ||
    !lesson.codeRadar ||
    !lesson.reflexCheck
  ) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-slate-300">Bu eğitim modülü yakında aktif olacak.</p>
        <Link
          href="/learn"
          className="mt-4 inline-flex items-center gap-2 rounded-xl border border-sky-400/35 bg-sky-500/15 px-4 py-2 text-xs font-semibold text-sky-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Eğitimlere Dön
        </Link>
      </div>
    );
  }

  const activeAnnotation =
    lesson.codeRadar.annotations.find((a) => a.id === selectedAnnotationId) ??
    lesson.codeRadar.annotations[0];

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8 space-y-6">
      {/* Top Breadcrumb & Title */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/learn"
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-sky-300 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Tüm Eğitimler
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold ${trackMeta.badgeClass}`}
          >
            {trackMeta.shortTitle} · {lesson.code}
          </span>
          <span
            className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold ${depthMeta.badgeClass}`}
          >
            {depthMeta.label}
          </span>
          <span className="rounded-md border border-amber-400/30 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-200">
            +{lesson.xpReward} XP
          </span>
        </div>
      </div>

      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-100">
          {lesson.title}
        </h1>
        <p className="mt-1.5 text-sm text-slate-400">{lesson.subtitle}</p>
      </div>

      {/* 4-Step Stepper */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {STEPS.map((s) => {
          const Icon = s.icon;
          const isCurrent = step === s.id;
          const isPast = step > s.id || (s.id === 4 && completed);
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setStep(s.id)}
              className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition-all cursor-pointer ${
                isCurrent
                  ? "border-sky-400/55 bg-[#162340] text-sky-100 shadow-[0_0_20px_rgba(56,189,248,0.12)]"
                  : isPast
                  ? "border-emerald-400/30 bg-emerald-500/8 text-emerald-200"
                  : "border-slate-400/15 bg-[#10192E] text-slate-400 hover:border-slate-400/30 hover:text-slate-200"
              }`}
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg font-mono text-[11px] font-bold ${
                  isCurrent
                    ? "bg-sky-400/20 text-sky-300"
                    : isPast
                    ? "bg-emerald-500/20 text-emerald-300"
                    : "bg-slate-800 text-slate-400"
                }`}
              >
                {isPast && !isCurrent ? "✓" : s.id}
              </span>
              <span className="truncate flex items-center gap-1.5">
                <Icon className="h-3.5 w-3.5 shrink-0 opacity-80" />
                {s.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Step Content Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18 }}
          className="rounded-2xl border border-slate-400/15 bg-[#111B30] p-5 sm:p-7 shadow-[0_12px_40px_rgba(2,6,23,0.45)]"
        >
          {/* STEP 1: ANALOGY */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-500/10 px-3 py-1 text-[11px] font-medium text-sky-200 mb-3">
                  <BookOpen className="h-3.5 w-3.5" />
                  Adım 1 / 4 — Kodsuz Zihinsel Model
                </div>
                <h2 className="text-xl font-bold text-slate-100">
                  {lesson.analogy.headline}
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  {lesson.analogy.subtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {lesson.analogy.metaphorCards.map((card) => (
                  <div
                    key={card.id}
                    className={`rounded-xl border p-4 flex flex-col justify-between ${
                      card.visibility === "public"
                        ? "border-amber-400/25 bg-[#0D162B]"
                        : "border-emerald-400/25 bg-[#0D162B]"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold ${
                            card.visibility === "public"
                              ? "bg-amber-500/15 text-amber-200"
                              : "bg-emerald-500/15 text-emerald-200"
                          }`}
                        >
                          {card.visibility === "public" ? (
                            <Eye className="h-3 w-3" />
                          ) : (
                            <EyeOff className="h-3 w-3" />
                          )}
                          {card.emojiOrTag}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-slate-100">
                        {card.role}
                      </h3>
                      <div className="mt-0.5 font-mono text-[11px] text-sky-300">
                        {card.techName}
                      </div>
                      <p className="mt-3 text-xs leading-relaxed text-slate-300">
                        {card.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-sky-400/30 bg-sky-500/10 p-4">
                <Lightbulb className="h-5 w-5 text-sky-300 shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm leading-relaxed text-sky-100">
                  {lesson.analogy.keyTakeaway}
                </p>
              </div>
            </div>
          )}

          {/* STEP 2: INTERACTIVE VISUAL SANDBOX */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-[11px] font-medium text-indigo-200 mb-3">
                  <Cpu className="h-3.5 w-3.5" />
                  Adım 2 / 4 — Tıkla, Kır, Gözünle Gör
                </div>
                <h2 className="text-xl font-bold text-slate-100">
                  {lesson.visual.title}
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  {lesson.visual.instruction}
                </p>
              </div>

              <InteractiveVisualWidget type={lesson.visual.playgroundType} />

              <div className="flex items-start gap-3 rounded-xl border border-indigo-400/30 bg-indigo-500/10 p-4">
                <Sparkles className="h-5 w-5 text-indigo-300 shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm leading-relaxed text-indigo-100">
                  {lesson.visual.ahaNote}
                </p>
              </div>
            </div>
          )}

          {/* STEP 3: CODE RADAR */}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-[11px] font-medium text-amber-200 mb-3">
                  <Code2 className="h-3.5 w-3.5" />
                  Adım 3 / 4 — Kod Yazma, Kırmızı Bayrağı Tanı
                </div>
                <h2 className="text-xl font-bold text-slate-100">
                  {lesson.codeRadar.title}
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  {lesson.codeRadar.subtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Code Block */}
                <div className="lg:col-span-7 rounded-xl border border-slate-400/15 bg-[#080E1C] overflow-hidden">
                  <div className="border-b border-slate-400/10 bg-[#0D1528] px-4 py-2 font-mono text-[11px] text-slate-400">
                    {lesson.codeRadar.fileName}
                  </div>
                  <div className="p-3 font-mono text-xs overflow-x-auto space-y-0.5">
                    {lesson.codeRadar.codeLines.map((line, index) => {
                      const lineNum = index + 1;
                      const annotation = lesson.codeRadar?.annotations.find(
                        (a) => a.lineNumber === lineNum
                      );
                      const isSelected =
                        annotation && annotation.id === activeAnnotation?.id;

                      return (
                        <div
                          key={lineNum}
                          onClick={() => {
                            if (annotation) setSelectedAnnotationId(annotation.id);
                          }}
                          className={`flex items-start gap-3 rounded-md px-2 py-1 transition-colors ${
                            annotation ? "cursor-pointer" : ""
                          } ${
                            isSelected
                              ? annotation.severity === "danger"
                                ? "bg-rose-500/20 border border-rose-400/40"
                                : annotation.severity === "warning"
                                ? "bg-amber-500/20 border border-amber-400/40"
                                : "bg-emerald-500/20 border border-emerald-400/40"
                              : annotation
                              ? "bg-slate-800/45 hover:bg-slate-800/75"
                              : ""
                          }`}
                        >
                          <span className="w-5 shrink-0 select-none text-right text-slate-500">
                            {lineNum}
                          </span>
                          <span className="whitespace-pre text-slate-200">
                            {line || " "}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Annotation Inspector */}
                <div className="lg:col-span-5 flex flex-col gap-2.5">
                  {lesson.codeRadar.annotations.map((ann) => {
                    const isSelected = ann.id === activeAnnotation?.id;
                    return (
                      <button
                        key={ann.id}
                        type="button"
                        onClick={() => setSelectedAnnotationId(ann.id)}
                        className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                          isSelected
                            ? ann.severity === "danger"
                              ? "border-rose-400/50 bg-rose-500/12"
                              : ann.severity === "warning"
                              ? "border-amber-400/50 bg-amber-500/12"
                              : "border-emerald-400/50 bg-emerald-500/12"
                            : "border-slate-400/15 bg-[#0D1528] hover:border-slate-400/35"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-xs font-semibold text-slate-100">
                            {ann.label}
                          </span>
                          <span className="font-mono text-[10px] text-slate-400">
                            Satır {ann.lineNumber}
                          </span>
                        </div>
                        <p className="text-xs leading-relaxed text-slate-300">
                          {ann.explanation}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300 mb-1">
                  AI&apos;a Vereceğin Mimari Talimat
                </div>
                <p className="text-xs sm:text-sm text-emerald-100 leading-relaxed">
                  {lesson.codeRadar.aiPromptTip}
                </p>
              </div>
            </div>
          )}

          {/* STEP 4: REFLEX CHECK */}
          {step === 4 && (
            <div className="space-y-5">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-medium text-emerald-200 mb-3">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Adım 4 / 4 — Tek Soruluk Refleks Kontrolü
                </div>
                <h2 className="text-lg sm:text-xl font-bold text-slate-100 leading-snug">
                  {lesson.reflexCheck.prompt}
                </h2>
              </div>

              <div className="space-y-2.5">
                {lesson.reflexCheck.options.map((opt) => {
                  const isPicked = selectedOptionId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        handleSelectReflexOption(opt.id, opt.isCorrect)
                      }
                      className={`w-full rounded-xl border p-4 text-left text-sm transition-all cursor-pointer ${
                        isPicked
                          ? opt.isCorrect
                            ? "border-emerald-400/60 bg-emerald-500/15 text-emerald-100"
                            : "border-rose-400/60 bg-rose-500/15 text-rose-100"
                          : "border-slate-400/15 bg-[#0D1528] text-slate-200 hover:border-sky-400/40"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {selectedOption && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex items-start gap-3 rounded-xl border p-4 text-xs sm:text-sm ${
                    selectedOption.isCorrect
                      ? "border-emerald-400/45 bg-emerald-500/12 text-emerald-100"
                      : "border-rose-400/45 bg-rose-500/12 text-rose-100"
                  }`}
                >
                  {selectedOption.isCorrect ? (
                    <Trophy className="h-5 w-5 text-emerald-300 shrink-0 mt-0.5" />
                  ) : (
                    <ShieldAlert className="h-5 w-5 text-rose-300 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-2">
                    <p className="leading-relaxed">{selectedOption.feedback}</p>
                    {selectedOption.isCorrect && (
                      <div className="flex flex-wrap items-center gap-2.5 pt-2">
                        <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/20 px-2.5 py-1 font-mono text-xs font-semibold text-amber-200">
                          <Flame className="h-3.5 w-3.5" />
                          {earnedXp > 0
                            ? `+${earnedXp} XP Kazanıldı!`
                            : "Ders Tamamlandı"}
                        </span>

                        {nextLesson && (
                          <Link
                            href={`/learn/${nextLesson.slug}`}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-400 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-sky-300 transition-colors"
                          >
                            Sonraki Ders: {nextLesson.code}
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        )}

                        {lesson.linkedCaseSlug && (
                          <Link
                            href={`/cases/${lesson.linkedCaseSlug}`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-3.5 py-1.5 text-xs font-semibold text-emerald-100 hover:bg-emerald-500/25 transition-colors"
                          >
                            Şimdi Arenada Pratik Yap
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Bottom Prev / Next Step Bar */}
      <div className="flex items-center justify-between pt-1">
        <button
          type="button"
          disabled={step === 1}
          onClick={() => setStep((s) => Math.max(1, s - 1) as 1 | 2 | 3 | 4)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-400/20 bg-[#10192E] px-4 py-2 text-xs font-medium text-slate-200 hover:border-slate-400/40 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Önceki Adım
        </button>

        {step < 4 ? (
          <button
            type="button"
            onClick={() => setStep((s) => Math.min(4, s + 1) as 1 | 2 | 3 | 4)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-sky-400 px-5 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-300 cursor-pointer transition-colors"
          >
            Sonraki Adım
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        ) : (
          <Link
            href="/learn"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-400/25 bg-[#10192E] px-4 py-2 text-xs font-medium text-slate-200 hover:border-sky-400/40 transition-colors"
          >
            Eğitim Kataloğuna Dön
          </Link>
        )}
      </div>
    </div>
  );
}

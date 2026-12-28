"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Copy, X } from "lucide-react";
import type { LessonModule } from "@/types/lesson";
import {
  LESSON_DEPTHS,
  LESSON_TRACK_MAP,
  getActiveLessons,
} from "@/data/lessons";
import { markLessonCompleted } from "@/engine/lessonProgress";
import { InteractiveVisualWidget } from "./InteractiveVisualWidget";
import {
  primaryButton,
  secondaryButton,
  sectionLabel,
} from "@/components/ui/styles";

interface LessonPlayerProps {
  lesson: LessonModule;
}

const STEPS = [
  { id: 1 as const, code: "01", label: "Zihinsel model" },
  { id: 2 as const, code: "02", label: "Canlı deney" },
  { id: 3 as const, code: "03", label: "Kod radarı" },
  { id: 4 as const, code: "04", label: "Hızlı kontrol" },
];

export function LessonPlayer({ lesson }: LessonPlayerProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedAnnotationId, setSelectedAnnotationId] = useState<string | null>(
    lesson.codeRadar?.annotations[0]?.id ?? null
  );
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);
  const [earnedXp, setEarnedXp] = useState(0);
  const [copiedTip, setCopiedTip] = useState(false);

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

  const handleCopyTip = async () => {
    if (!lesson.codeRadar?.aiPromptTip) return;
    try {
      await navigator.clipboard.writeText(lesson.codeRadar.aiPromptTip);
      setCopiedTip(true);
      setTimeout(() => setCopiedTip(false), 1800);
    } catch {
      // Ignore
    }
  };

  if (
    !lesson.analogy ||
    !lesson.visual ||
    !lesson.codeRadar ||
    !lesson.reflexCheck
  ) {
    return (
      <div className="mx-auto max-w-[920px] px-4 py-16 text-center space-y-4">
        <p className="text-[14px] text-slate-400">
          Bu eğitim modülü yakında aktif olacak.
        </p>
        <Link href="/learn" className={secondaryButton}>
          <ArrowLeft className="h-3.5 w-3.5" />
          Eğitimlere dön
        </Link>
      </div>
    );
  }

  const activeAnnotation =
    lesson.codeRadar.annotations.find((a) => a.id === selectedAnnotationId) ??
    lesson.codeRadar.annotations[0];

  return (
    <div className="mx-auto max-w-[920px] px-4 py-8 sm:px-6 sm:py-10 space-y-8">
      {/* Top Breadcrumb + Metadata */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-[12px]">
        <Link
          href="/learn"
          className="inline-flex items-center gap-1.5 text-slate-400 transition-colors hover:text-slate-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Eğitimler
        </Link>
        <span className="font-mono text-[11px] text-slate-500">
          {trackMeta.shortTitle} · {lesson.code} · {depthMeta.label} · ~
          {lesson.durationMinutes} dk · +{lesson.xpReward} XP
        </span>
      </div>

      {/* Title */}
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-100 sm:text-[28px]">
          {lesson.title}
        </h1>
        <p className="text-[14px] leading-relaxed text-slate-400">
          {lesson.subtitle}
        </p>
      </header>

      {/* Quiet Underline Stepper */}
      <nav
        aria-label="Ders adımları"
        className="flex gap-6 overflow-x-auto border-b border-white/[0.08]"
      >
        {STEPS.map((s) => {
          const isCurrent = step === s.id;
          const isPast = step > s.id || (s.id === 4 && completed);
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setStep(s.id)}
              className={`relative shrink-0 cursor-pointer pb-2.5 text-[13px] transition-colors ${
                isCurrent
                  ? "text-slate-100 after:absolute after:inset-x-0 after:-bottom-px after:h-px after:bg-slate-100"
                  : isPast
                  ? "text-emerald-400/85 hover:text-emerald-300"
                  : "text-slate-500 hover:text-slate-300"
              }`}
            >
              <span className="mr-1.5 font-mono text-[11px]">
                {isPast && !isCurrent ? "✓" : s.code}
              </span>
              {s.label}
            </button>
          );
        })}
      </nav>

      {/* Active Step Content */}
      <div className="min-h-[340px]">
        {/* STEP 1: ANALOGY */}
        {step === 1 && (
          <div className="space-y-8">
            <div className="space-y-1.5">
              <div className={sectionLabel}>01 · Zihinsel model</div>
              <h2 className="text-[18px] font-medium text-slate-100">
                {lesson.analogy.headline}
              </h2>
              <p className="text-[13.5px] leading-relaxed text-slate-400">
                {lesson.analogy.subtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-x-8 gap-y-6 md:grid-cols-3">
              {lesson.analogy.metaphorCards.map((card) => (
                <div
                  key={card.id}
                  className="border-t border-white/[0.08] pt-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2 font-mono text-[10.5px] text-slate-500">
                    <span>{card.techName}</span>
                    <span
                      className={
                        card.visibility === "public"
                          ? "text-amber-400/80"
                          : "text-emerald-400/80"
                      }
                    >
                      {card.visibility === "public" ? "açık" : "gizli"}
                    </span>
                  </div>
                  <h3 className="text-[14px] font-medium text-slate-100">
                    {card.role}
                  </h3>
                  <p className="text-[13px] leading-relaxed text-slate-400">
                    {card.description}
                  </p>
                </div>
              ))}
            </div>

            <blockquote className="border-l-2 border-slate-500 pl-4 text-[13.5px] leading-relaxed text-slate-300">
              {lesson.analogy.keyTakeaway}
            </blockquote>
          </div>
        )}

        {/* STEP 2: INTERACTIVE VISUAL SANDBOX */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="space-y-1.5">
              <div className={sectionLabel}>02 · Canlı deney</div>
              <h2 className="text-[18px] font-medium text-slate-100">
                {lesson.visual.title}
              </h2>
              <p className="text-[13.5px] leading-relaxed text-slate-400">
                {lesson.visual.instruction}
              </p>
            </div>

            <div className="rounded-lg border border-white/[0.08] bg-[#0F1729] p-4 sm:p-5">
              <InteractiveVisualWidget type={lesson.visual.playgroundType} />
            </div>

            <blockquote className="border-l-2 border-slate-500 pl-4 text-[13px] leading-relaxed text-slate-400">
              {lesson.visual.ahaNote}
            </blockquote>
          </div>
        )}

        {/* STEP 3: CODE RADAR */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="space-y-1.5">
              <div className={sectionLabel}>03 · Kod radarı</div>
              <h2 className="text-[18px] font-medium text-slate-100">
                {lesson.codeRadar.title}
              </h2>
              <p className="text-[13.5px] leading-relaxed text-slate-400">
                {lesson.codeRadar.subtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* Code Panel */}
              <div className="lg:col-span-7 overflow-hidden rounded-md border border-white/[0.08] bg-[#080D19]">
                <div className="border-b border-white/[0.06] px-3 py-1.5 font-mono text-[11px] text-slate-500">
                  {lesson.codeRadar.fileName}
                </div>
                <div className="overflow-x-auto py-2 font-mono text-[12px]">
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
                        className={`flex items-start gap-3 px-3 py-[3px] transition-colors ${
                          annotation ? "cursor-pointer" : ""
                        } ${
                          isSelected
                            ? annotation.severity === "danger"
                              ? "border-l-2 border-rose-500 bg-rose-500/12 text-rose-100"
                              : annotation.severity === "warning"
                              ? "border-l-2 border-amber-500 bg-amber-500/12 text-amber-100"
                              : "border-l-2 border-emerald-500 bg-emerald-500/12 text-emerald-100"
                            : annotation
                            ? "bg-white/[0.03] text-slate-200 hover:bg-white/[0.06]"
                            : "text-slate-400"
                        }`}
                      >
                        <span className="w-4 shrink-0 select-none text-right text-slate-600">
                          {lineNum}
                        </span>
                        <span className="whitespace-pre">{line || " "}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Annotation Rows */}
              <div className="lg:col-span-5 divide-y divide-white/[0.06] border-y border-white/[0.06]">
                {lesson.codeRadar.annotations.map((ann) => {
                  const isSelected = ann.id === activeAnnotation?.id;
                  const dotColor =
                    ann.severity === "danger"
                      ? "bg-rose-500"
                      : ann.severity === "warning"
                      ? "bg-amber-500"
                      : "bg-emerald-500";

                  return (
                    <button
                      key={ann.id}
                      type="button"
                      onClick={() => setSelectedAnnotationId(ann.id)}
                      className={`w-full cursor-pointer px-2 py-3 text-left transition-colors ${
                        isSelected ? "bg-white/[0.04]" : "hover:bg-white/[0.02]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 text-[13px] font-medium text-slate-200">
                          <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
                          {ann.label}
                        </span>
                        <span className="font-mono text-[11px] text-slate-600">
                          L{ann.lineNumber}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-400">
                        {ann.explanation}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-md border border-white/[0.08] bg-[#0F1729] p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className={sectionLabel}>AI&apos;a vereceğin talimat</span>
                <button
                  type="button"
                  onClick={handleCopyTip}
                  className="inline-flex cursor-pointer items-center gap-1 text-[12px] text-slate-400 hover:text-slate-100"
                >
                  {copiedTip ? (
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
              <p className="text-[13px] leading-relaxed text-slate-300">
                {lesson.codeRadar.aiPromptTip}
              </p>
            </div>
          </div>
        )}

        {/* STEP 4: REFLEX CHECK */}
        {step === 4 && (
          <div className="space-y-6">
            <div className="space-y-1.5">
              <div className={sectionLabel}>04 · Hızlı kontrol</div>
              <h2 className="text-[17px] font-medium leading-snug text-slate-100">
                {lesson.reflexCheck.prompt}
              </h2>
            </div>

            <div
              role="radiogroup"
              className="divide-y divide-white/[0.06] border-y border-white/[0.06]"
            >
              {lesson.reflexCheck.options.map((opt) => {
                const isPicked = selectedOptionId === opt.id;
                const isRight = isPicked && opt.isCorrect;
                const isWrong = isPicked && !opt.isCorrect;

                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={isPicked}
                    onClick={() =>
                      handleSelectReflexOption(opt.id, opt.isCorrect)
                    }
                    className={`flex w-full cursor-pointer items-start gap-3 px-2 py-3.5 text-left text-[13.5px] transition-colors ${
                      isRight
                        ? "bg-emerald-500/[0.08] text-slate-100"
                        : isWrong
                        ? "bg-rose-500/[0.08] text-rose-100"
                        : "text-slate-300 hover:bg-white/[0.025]"
                    }`}
                  >
                    <span
                      className={`mt-1 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border ${
                        isRight
                          ? "border-emerald-400 text-emerald-400"
                          : isWrong
                          ? "border-rose-400 text-rose-400"
                          : "border-white/20"
                      }`}
                    >
                      {isRight && <Check className="h-2.5 w-2.5" />}
                      {isWrong && <X className="h-2.5 w-2.5" />}
                    </span>
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {selectedOption && (
              <div
                className={`space-y-4 border-l-2 pl-4 text-[13px] ${
                  selectedOption.isCorrect
                    ? "border-emerald-500/70"
                    : "border-rose-500/70"
                }`}
              >
                <p className="leading-relaxed text-slate-200">
                  {selectedOption.feedback}
                  {selectedOption.isCorrect && earnedXp > 0 && (
                    <span className="ml-2 font-mono text-[12px] text-emerald-400">
                      +{earnedXp} XP
                    </span>
                  )}
                </p>

                {selectedOption.isCorrect && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {nextLesson && (
                      <Link
                        href={`/learn/${nextLesson.slug}`}
                        className={primaryButton}
                      >
                        Sonraki ders ({nextLesson.code})
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    )}

                    {lesson.linkedCaseSlug && (
                      <Link
                        href={`/cases/${lesson.linkedCaseSlug}`}
                        className={secondaryButton}
                      >
                        Arenada pratik yap →
                      </Link>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer Prev / Next */}
      <div className="flex items-center justify-between border-t border-white/[0.07] pt-5">
        <button
          type="button"
          disabled={step === 1}
          onClick={() => setStep((s) => Math.max(1, s - 1) as 1 | 2 | 3 | 4)}
          className={`${secondaryButton} disabled:opacity-35 disabled:cursor-not-allowed`}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Önceki
        </button>

        {step < 4 ? (
          <button
            type="button"
            onClick={() => setStep((s) => Math.min(4, s + 1) as 1 | 2 | 3 | 4)}
            className={primaryButton}
          >
            Sonraki
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        ) : (
          <Link href="/learn" className={secondaryButton}>
            Eğitimlere dön
          </Link>
        )}
      </div>
    </div>
  );
}

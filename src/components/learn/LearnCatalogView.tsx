"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Flame,
  GitBranch,
  Layers,
  Lock,
  Sparkles,
} from "lucide-react";
import { LESSONS, LESSON_TIERS, getActiveLessons } from "@/data/lessons";
import { CATEGORY_META } from "@/data/devTreeData";
import { loadLessonProgress } from "@/engine/lessonProgress";
import type { LessonTier } from "@/types/lesson";

type TierFilter = "all" | LessonTier;

export function LearnCatalogView() {
  const [tierFilter, setTierFilter] = useState<TierFilter>("all");
  const [completedSlugs, setCompletedSlugs] = useState<string[]>([]);
  const [lessonXp, setLessonXp] = useState(0);

  useEffect(() => {
    const sync = () => {
      const progress = loadLessonProgress();
      setCompletedSlugs(progress.completedSlugs);
      setLessonXp(progress.totalLessonXp);
    };
    sync();
    window.addEventListener("anti-vibecoding:progress-updated", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("anti-vibecoding:progress-updated", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const activeLessons = getActiveLessons();
  const completedActiveCount = activeLessons.filter((l) =>
    completedSlugs.includes(l.slug)
  ).length;

  const visibleTiers: LessonTier[] =
    tierFilter === "all" ? [0, 1, 2, 3] : [tierFilter];

  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      {/* Hero Header */}
      <section className="rounded-2xl border border-slate-400/15 bg-gradient-to-br from-[#111B30] via-[#0F182C] to-[#0B1120] p-6 sm:p-8 shadow-[0_14px_40px_rgba(2,6,23,0.45)]">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-medium text-emerald-200">
              <Sparkles className="h-3.5 w-3.5" />
              Kod Ezberi Yok • Görsel & İnteraktif Sistem Okuryazarlığı
            </div>
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-100">
              Sıfırdan Mimara Görsel Eğitimler
            </h1>
            <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
              Hiç kod bilmiyorsan <span className="text-emerald-300 font-medium">Seviye 0</span>&apos;dan başla:
              3 dakikalık canlı deneylerle tarayıcı, sunucu, API, veritabanı ve güvenlik duvarlarının nasıl çalıştığını gör.
              Ardından doğrudan Vaka Arenası&apos;nda AI&apos;ın hatalarını yakala.
            </p>
          </div>

          {/* Progress Summary Card */}
          <div className="w-full lg:w-72 shrink-0 rounded-xl border border-slate-400/15 bg-[#0A1020] p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400 font-medium">Eğitim İlerlemesi</span>
              <span className="font-mono font-semibold text-sky-300">
                {completedActiveCount} / {activeLessons.length} Aktif Ders
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-sky-400 transition-all duration-500"
                style={{
                  width: `${
                    activeLessons.length > 0
                      ? Math.round((completedActiveCount / activeLessons.length) * 100)
                      : 0
                  }%`,
                }}
              />
            </div>
            <div className="flex items-center justify-between pt-1 text-xs">
              <span className="inline-flex items-center gap-1.5 text-amber-200 font-mono font-semibold">
                <Flame className="h-3.5 w-3.5 text-amber-300" />
                +{lessonXp} Eğitim XP
              </span>
              <Link
                href="/tree"
                className="inline-flex items-center gap-1 text-sky-300 hover:text-sky-200 transition-colors"
              >
                <GitBranch className="h-3.5 w-3.5" />
                DevTree Haritası
              </Link>
            </div>
          </div>
        </div>

        {/* Tier Filter Pills */}
        <div className="mt-6 flex flex-wrap items-center gap-2 pt-5 border-t border-slate-400/12">
          <button
            type="button"
            onClick={() => setTierFilter("all")}
            className={`rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
              tierFilter === "all"
                ? "border-sky-400/50 bg-sky-500/15 text-sky-100"
                : "border-slate-400/15 bg-[#0C1426] text-slate-400 hover:text-slate-200"
            }`}
          >
            Tüm Seviyeler ({LESSONS.length})
          </button>

          {([0, 1, 2, 3] as LessonTier[]).map((tier) => {
            const meta = LESSON_TIERS[tier];
            const count = LESSONS.filter((l) => l.tier === tier).length;
            const active = tierFilter === tier;
            return (
              <button
                key={tier}
                type="button"
                onClick={() => setTierFilter(tier)}
                className={`rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? meta.badgeClass
                    : "border-slate-400/15 bg-[#0C1426] text-slate-400 hover:text-slate-200"
                }`}
              >
                {meta.code}: {meta.label} ({count})
              </button>
            );
          })}
        </div>
      </section>

      {/* Tier Sections */}
      <div className="space-y-8">
        {visibleTiers.map((tier) => {
          const meta = LESSON_TIERS[tier];
          const tierLessons = LESSONS.filter((l) => l.tier === tier);

          return (
            <section key={tier} className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold ${meta.badgeClass}`}
                    >
                      {meta.code}
                    </span>
                    <h2 className="text-lg sm:text-xl font-bold text-slate-100">
                      {meta.label}
                    </h2>
                  </div>
                  <p className="mt-1 text-xs sm:text-sm text-slate-400">
                    {meta.description}
                  </p>
                </div>
                <span className="text-[11px] text-slate-500 font-medium">
                  Hedef: {meta.audience}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {tierLessons.map((lesson) => {
                  const isActive = lesson.availability === "active";
                  const isDone = completedSlugs.includes(lesson.slug);
                  const catMeta = CATEGORY_META[lesson.devTreeCategory];

                  return (
                    <div
                      key={lesson.slug}
                      className={`group rounded-2xl border p-5 flex flex-col justify-between transition-all ${
                        isActive
                          ? isDone
                            ? "border-emerald-400/35 bg-[#111E33] hover:border-emerald-400/60"
                            : "border-slate-400/15 bg-[#111B30] hover:border-sky-400/45 hover:bg-[#142038]"
                          : "border-slate-400/10 bg-[#0D1526]/75 opacity-80"
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-[11px] font-bold text-slate-400">
                              {lesson.code}
                            </span>
                            <span
                              className="rounded-md px-2 py-0.5 text-[10px] font-medium"
                              style={{
                                backgroundColor: catMeta.badgeBg,
                                color: catMeta.accent,
                                border: `1px solid ${catMeta.border}`,
                              }}
                            >
                              {catMeta.label}
                            </span>
                          </div>

                          {isDone ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                              <CheckCircle2 className="h-3 w-3" />
                              Tamamlandı
                            </span>
                          ) : !isActive ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-400">
                              <Lock className="h-3 w-3" />
                              Yakında
                            </span>
                          ) : (
                            <span className="rounded-full border border-amber-400/30 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-200">
                              +{lesson.xpReward} XP
                            </span>
                          )}
                        </div>

                        <div>
                          <h3 className="text-base font-bold text-slate-100 leading-snug">
                            {lesson.title}
                          </h3>
                          <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                            {lesson.subtitle}
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 pt-3.5 border-t border-slate-400/10 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                          <Clock className="h-3.5 w-3.5" />
                          ~{lesson.durationMinutes} dk
                        </span>

                        <div className="flex items-center gap-2">
                          {lesson.linkedCaseSlug && (
                            <Link
                              href={`/cases/${lesson.linkedCaseSlug}`}
                              title="İlgili Vaka"
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-400/20 bg-[#0B1222] px-2.5 py-1.5 text-[11px] font-medium text-slate-300 hover:border-sky-400/40 hover:text-sky-200 transition-colors"
                            >
                              <Layers className="h-3 w-3" />
                              Vaka
                            </Link>
                          )}

                          {isActive ? (
                            <Link
                              href={`/learn/${lesson.slug}`}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-400 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-sky-300 transition-colors"
                            >
                              <BookOpen className="h-3.5 w-3.5" />
                              {isDone ? "Tekrar İncele" : "Derse Başla"}
                              <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-lg border border-slate-400/15 bg-slate-900/60 px-3 py-1.5 text-[11px] font-medium text-slate-500">
                              Hazırlanıyor
                            </span>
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

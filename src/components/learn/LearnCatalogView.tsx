"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Check, Search, X } from "lucide-react";
import {
  LEARNING_PATHS,
  LESSONS,
  LESSON_DEPTHS,
  LESSON_DEPTH_ORDER,
  LESSON_TRACKS,
  LESSON_TRACK_MAP,
  getActiveLessons,
} from "@/data/lessons";
import { loadLessonProgress } from "@/engine/lessonProgress";
import { PageHeader } from "@/components/ui/PageHeader";
import { UnderlineTabs } from "@/components/ui/UnderlineTabs";
import { rowHover, sectionLabel } from "@/components/ui/styles";
import type { LessonDepth, LessonTrackId } from "@/types/lesson";

type TrackFilter = "all" | LessonTrackId;
type DepthFilter = "all" | LessonDepth;

export function LearnCatalogView() {
  const [trackFilter, setTrackFilter] = useState<TrackFilter>("all");
  const [depthFilter, setDepthFilter] = useState<DepthFilter>("all");
  const [query, setQuery] = useState("");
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
  const completedCount = activeLessons.filter((l) =>
    completedSlugs.includes(l.slug)
  ).length;

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("tr-TR");
    return LESSONS.filter((lesson) => {
      if (trackFilter !== "all" && lesson.track !== trackFilter) return false;
      if (depthFilter !== "all" && lesson.depth !== depthFilter) return false;
      if (!q) return true;
      return (
        lesson.title.toLocaleLowerCase("tr-TR").includes(q) ||
        lesson.subtitle.toLocaleLowerCase("tr-TR").includes(q) ||
        lesson.code.toLocaleLowerCase("tr-TR").includes(q) ||
        LESSON_TRACK_MAP[lesson.track].title.toLocaleLowerCase("tr-TR").includes(q)
      );
    });
  }, [trackFilter, depthFilter, query]);

  const visibleTracks = LESSON_TRACKS.filter((t) =>
    filtered.some((l) => l.track === t.id)
  );

  const trackTabs = [
    { id: "all" as TrackFilter, label: "Tümü", count: LESSONS.length },
    ...LESSON_TRACKS.map((t) => ({
      id: t.id as TrackFilter,
      label: t.shortTitle,
      count: LESSONS.filter((l) => l.track === t.id).length,
    })).filter((t) => t.count > 0),
  ];

  return (
    <div className="mx-auto max-w-[1100px] space-y-10 px-4 py-10 sm:px-6">
      <PageHeader
        title="Eğitimler"
        description="Üç dakikalık interaktif denemelerle sistemlerin arka planda nasıl çalıştığını gör. Kod ezberi yok."
        aside={
          <>
            {completedCount}/{activeLessons.length} ders · {lessonXp} XP
          </>
        }
      />

      {/* Learning paths */}
      <section>
        <h2 className={sectionLabel}>Öğrenme rotaları</h2>
        <div className="mt-4 grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
          {LEARNING_PATHS.map((path) => {
            const done = path.lessonSlugs.filter((s) =>
              completedSlugs.includes(s)
            ).length;
            const total = path.lessonSlugs.length;
            const nextSlug =
              path.lessonSlugs.find((s) => !completedSlugs.includes(s)) ??
              path.lessonSlugs[0];

            return (
              <Link
                key={path.id}
                href={`/learn/${nextSlug}`}
                className="group block border-t border-white/[0.08] pt-3"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-[14px] font-medium text-slate-200 transition-colors group-hover:text-white">
                    {path.title}
                  </h3>
                  <span className="shrink-0 font-mono text-[11px] text-slate-500">
                    {done}/{total}
                  </span>
                </div>
                <p className="mt-1.5 line-clamp-3 text-[12px] leading-relaxed text-slate-500">
                  {path.subtitle}
                </p>
                <div className="mt-3 h-px w-full bg-white/[0.08]">
                  <div
                    className="h-px bg-slate-300 transition-all"
                    style={{ width: `${Math.round((done / total) * 100)}%` }}
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Toolbar */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-600" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ara: F12, RLS, API, N+1…"
              className="w-full rounded-md border border-white/[0.08] bg-transparent py-1.5 pl-8 pr-8 text-[13px] text-slate-200 placeholder:text-slate-600 outline-none transition-colors focus:border-white/25"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Aramayı temizle"
                className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer text-slate-600 hover:text-slate-300"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1 text-[12px]">
            <span className="mr-1 text-slate-600">Derinlik</span>
            {(["all", ...LESSON_DEPTH_ORDER] as DepthFilter[]).map((d) => {
              const active = depthFilter === d;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDepthFilter(d)}
                  className={`cursor-pointer rounded px-2 py-1 transition-colors ${
                    active
                      ? "bg-white/[0.08] text-slate-100"
                      : "text-slate-500 hover:text-slate-300"
                  }`}
                >
                  {d === "all" ? "Tümü" : LESSON_DEPTHS[d].label}
                </button>
              );
            })}
          </div>
        </div>

        <UnderlineTabs
          ariaLabel="Uzmanlık alanı"
          items={trackTabs}
          value={trackFilter}
          onChange={setTrackFilter}
        />
      </section>

      {/* Lessons grouped by track */}
      {visibleTracks.length === 0 ? (
        <p className="text-[13px] text-slate-500">
          Eşleşen ders yok.{" "}
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setTrackFilter("all");
              setDepthFilter("all");
            }}
            className="cursor-pointer text-slate-300 underline decoration-white/20 underline-offset-4"
          >
            Filtreleri temizle
          </button>
        </p>
      ) : (
        <div className="space-y-9">
          {visibleTracks.map((track) => {
            const lessons = filtered.filter((l) => l.track === track.id);
            return (
              <section key={track.id}>
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="text-[14px] font-medium text-slate-200">
                    {track.title}
                  </h2>
                  <span className="hidden max-w-md truncate text-[12px] text-slate-600 sm:block">
                    {track.description}
                  </span>
                </div>

                <div className="mt-3 divide-y divide-white/[0.06] border-y border-white/[0.06]">
                  {lessons.map((lesson) => {
                    const isActive = lesson.availability === "active";
                    const isDone = completedSlugs.includes(lesson.slug);

                    const row = (
                      <>
                        <span className="col-span-4 flex items-center gap-2.5 sm:col-span-2">
                          <span
                            className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border ${
                              isDone
                                ? "border-emerald-500/70 bg-emerald-500/15"
                                : "border-white/15"
                            }`}
                          >
                            {isDone && <Check className="h-2.5 w-2.5 text-emerald-400" />}
                          </span>
                          <span className="font-mono text-[12px] text-slate-500">
                            {lesson.code}
                          </span>
                        </span>

                        <span className="col-span-8 min-w-0 sm:col-span-6">
                          <span className="block truncate text-[14px] text-slate-200">
                            {lesson.title}
                          </span>
                          <span className="mt-0.5 hidden truncate text-[12px] text-slate-500 sm:block">
                            {lesson.subtitle}
                          </span>
                        </span>

                        <span className="hidden text-[12px] text-slate-400 sm:col-span-2 sm:block">
                          {LESSON_DEPTHS[lesson.depth].label}
                          <span className="ml-2 font-mono text-slate-600">
                            {lesson.durationMinutes} dk
                          </span>
                        </span>

                        <span className="hidden text-right font-mono text-[12px] text-slate-500 sm:col-span-2 sm:block">
                          {isActive ? `${lesson.xpReward} XP` : "Yakında"}
                        </span>
                      </>
                    );

                    return isActive ? (
                      <Link
                        key={lesson.slug}
                        href={`/learn/${lesson.slug}`}
                        className={`grid grid-cols-12 items-center gap-3 px-1 py-3 ${rowHover}`}
                      >
                        {row}
                      </Link>
                    ) : (
                      <div
                        key={lesson.slug}
                        className="grid grid-cols-12 items-center gap-3 px-1 py-3 opacity-45"
                      >
                        {row}
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

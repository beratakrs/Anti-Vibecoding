"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Flame,
  GitBranch,
  Layers,
  Lock,
  Search,
  Sparkles,
  X,
} from "lucide-react";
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
import type { LessonDepth, LessonTrackId } from "@/types/lesson";

type TrackFilter = "all" | LessonTrackId;
type DepthFilter = "all" | LessonDepth;

export function LearnCatalogView() {
  const [trackFilter, setTrackFilter] = useState<TrackFilter>("all");
  const [depthFilter, setDepthFilter] = useState<DepthFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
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

  const filteredLessons = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase("tr-TR");
    return LESSONS.filter((lesson) => {
      if (trackFilter !== "all" && lesson.track !== trackFilter) return false;
      if (depthFilter !== "all" && lesson.depth !== depthFilter) return false;
      if (!q) return true;
      const trackMeta = LESSON_TRACK_MAP[lesson.track];
      const depthMeta = LESSON_DEPTHS[lesson.depth];
      return (
        lesson.title.toLocaleLowerCase("tr-TR").includes(q) ||
        lesson.subtitle.toLocaleLowerCase("tr-TR").includes(q) ||
        lesson.code.toLocaleLowerCase("tr-TR").includes(q) ||
        trackMeta.title.toLocaleLowerCase("tr-TR").includes(q) ||
        depthMeta.label.toLocaleLowerCase("tr-TR").includes(q)
      );
    });
  }, [trackFilter, depthFilter, searchQuery]);

  // Tracks that have at least one matching lesson (or the selected track)
  const visibleTracks = useMemo(() => {
    return LESSON_TRACKS.filter((track) => {
      if (trackFilter !== "all" && track.id !== trackFilter) return false;
      return filteredLessons.some((l) => l.track === track.id);
    });
  }, [trackFilter, filteredLessons]);

  const clearFilters = () => {
    setTrackFilter("all");
    setDepthFilter("all");
    setSearchQuery("");
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      {/* Hero Header */}
      <section className="rounded-2xl border border-slate-400/15 bg-gradient-to-br from-[#111B30] via-[#0F182C] to-[#0B1120] p-6 sm:p-8 shadow-[0_14px_40px_rgba(2,6,23,0.45)]">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-medium text-emerald-200">
              <Sparkles className="h-3.5 w-3.5" />
              Alan × Derinlik Mühendislik Kütüphanesi
            </div>
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-100">
              Görsel Sistem &amp; Mimari Eğitimleri
            </h1>
            <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
              Kod ezberlemek yerine yazılım dünyasını{" "}
              <span className="text-sky-300 font-medium">uzmanlık alanlarına</span> göre
              ve kendi derinliğine uygun şekilde (
              <span className="text-emerald-300 font-medium">Keşif</span> →{" "}
              <span className="text-sky-300 font-medium">Temel</span> →{" "}
              <span className="text-amber-300 font-medium">Uygulama</span> →{" "}
              <span className="text-rose-300 font-medium">Derinlik</span>) 3 dakikalık
              canlı deneylerle öğren.
            </p>
          </div>

          {/* Progress Summary Card */}
          <div className="w-full lg:w-72 shrink-0 rounded-xl border border-slate-400/15 bg-[#0A1020] p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400 font-medium">Eğitim İlerlemesi</span>
              <span className="font-mono font-semibold text-sky-300">
                {completedActiveCount} / {activeLessons.length} Ders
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
      </section>

      {/* Curated Learning Paths */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
            <Compass className="h-4 w-4 text-emerald-300" />
            <span>Küratörlü Öğrenme Rotaları</span>
          </div>
          <span className="text-[11px] text-slate-500">
            Nereden başlayacağını bilmiyorsan bir rota seç
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {LEARNING_PATHS.map((path) => {
            const doneCount = path.lessonSlugs.filter((s) =>
              completedSlugs.includes(s)
            ).length;
            const nextSlug =
              path.lessonSlugs.find((s) => !completedSlugs.includes(s)) ??
              path.lessonSlugs[0];
            const percent = Math.round(
              (doneCount / Math.max(1, path.lessonSlugs.length)) * 100
            );

            return (
              <Link
                key={path.id}
                href={`/learn/${nextSlug}`}
                className="group rounded-2xl border border-slate-400/15 bg-[#111B30]/95 p-5 flex flex-col justify-between gap-4 hover:border-sky-400/45 hover:bg-[#14213B] transition-all"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold ${path.accentClass}`}
                    >
                      {path.badge}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">
                      {doneCount}/{path.lessonSlugs.length} ders
                    </span>
                  </div>
                  <h2 className="text-base font-bold text-slate-100 group-hover:text-sky-200 transition-colors">
                    {path.title}
                  </h2>
                  <p className="text-xs leading-relaxed text-slate-400">
                    {path.subtitle}
                  </p>
                </div>

                <div className="space-y-2.5">
                  <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-sky-400 transition-all"
                      style={{ width: `${Math.max(percent, doneCount > 0 ? 8 : 0)}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs font-semibold text-sky-300">
                    <span>
                      {doneCount === path.lessonSlugs.length
                        ? "Rota Tamamlandı — Tekrar İncele"
                        : doneCount > 0
                        ? "Kaldığın Yerden Devam Et"
                        : "Rotaya Başla"}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Search + Track Tabs + Depth Filter */}
      <section className="rounded-2xl border border-slate-400/15 bg-[#0F172B] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Konu, kavram veya kod ara (F12, RLS, API, N+1)..."
              className="w-full rounded-xl border border-slate-400/20 bg-[#090F1E] pl-9 pr-9 py-2 text-xs text-slate-100 placeholder:text-slate-500 outline-none focus:border-sky-400/55"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Aramayı temizle"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-200 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Depth Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-slate-400 mr-1">
              Derinlik:
            </span>
            <button
              type="button"
              onClick={() => setDepthFilter("all")}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                depthFilter === "all"
                  ? "border-sky-400/50 bg-sky-500/15 text-sky-100"
                  : "border-slate-400/15 bg-[#0A1122] text-slate-400 hover:text-slate-200"
              }`}
            >
              Tümü
            </button>
            {LESSON_DEPTH_ORDER.map((depth) => {
              const meta = LESSON_DEPTHS[depth];
              const isSelected = depthFilter === depth;
              return (
                <button
                  key={depth}
                  type="button"
                  onClick={() => setDepthFilter(depth)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    isSelected
                      ? meta.badgeClass
                      : "border-slate-400/15 bg-[#0A1122] text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {meta.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Track Tabs */}
        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-400/12">
          <button
            type="button"
            onClick={() => setTrackFilter("all")}
            className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              trackFilter === "all"
                ? "border-sky-400/50 bg-sky-500/15 text-sky-100"
                : "border-slate-400/15 bg-[#0A1122] text-slate-400 hover:text-slate-200"
            }`}
          >
            Tüm Alanlar ({LESSONS.length})
          </button>

          {LESSON_TRACKS.map((track) => {
            const count = LESSONS.filter((l) => l.track === track.id).length;
            if (count === 0) return null;
            const isSelected = trackFilter === track.id;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => setTrackFilter(track.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  isSelected
                    ? track.badgeClass
                    : "border-slate-400/15 bg-[#0A1122] text-slate-400 hover:text-slate-200"
                }`}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: track.accentHex }}
                />
                <span>{track.shortTitle}</span>
                <span className="font-mono text-[10px] opacity-75">({count})</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Track-Grouped Lessons */}
      {visibleTracks.length === 0 ? (
        <div className="rounded-2xl border border-slate-400/15 bg-[#10182B] p-10 text-center space-y-3">
          <p className="text-sm text-slate-300">
            Seçtiğin filtre veya aramayla eşleşen eğitim bulunamadı.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1.5 rounded-xl border border-sky-400/35 bg-sky-500/15 px-4 py-2 text-xs font-semibold text-sky-200 hover:bg-sky-500/25 cursor-pointer"
          >
            Filtreleri Sıfırla
          </button>
        </div>
      ) : (
        <div className="space-y-9">
          {visibleTracks.map((track) => {
            const trackLessons = filteredLessons.filter(
              (l) => l.track === track.id
            );

            return (
              <section key={track.id} className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: track.accentHex }}
                      />
                      <h2 className="text-lg sm:text-xl font-bold text-slate-100">
                        {track.title}
                      </h2>
                      <span className="rounded-md border border-slate-400/15 bg-[#0D1528] px-2 py-0.5 font-mono text-[10px] text-slate-400">
                        {trackLessons.length} ders
                      </span>
                    </div>
                    <p className="mt-1 text-xs sm:text-sm text-slate-400">
                      {track.description}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {trackLessons.map((lesson) => {
                    const isActive = lesson.availability === "active";
                    const isDone = completedSlugs.includes(lesson.slug);
                    const depthMeta = LESSON_DEPTHS[lesson.depth];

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
                                className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${depthMeta.badgeClass}`}
                              >
                                {depthMeta.label}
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
      )}
    </div>
  );
}

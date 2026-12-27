"use client";

import { useEffect, useState } from "react";
import { loadProgress } from "@/engine/simulatorEngine";
import { loadLessonProgress } from "@/engine/lessonProgress";
import { loadDailyStreak, type DailyStreakState } from "@/engine/dailyStreak";
import type { ProgressState } from "@/types/case";
import type { LessonProgressState } from "@/types/lesson";

export interface UnifiedProgress {
  cases: ProgressState;
  lessons: LessonProgressState;
  daily: DailyStreakState;
  /** Arena XP + Lesson XP + Daily Audit XP — the single score used everywhere. */
  totalXp: number;
}

const EMPTY: UnifiedProgress = {
  cases: { completedSlugs: [], flawlessSlugs: [], totalXp: 0, attempts: [] },
  lessons: { completedSlugs: [], totalLessonXp: 0 },
  daily: {
    completedDates: [],
    currentStreak: 0,
    longestStreak: 0,
    totalDailyXp: 0,
  },
  totalXp: 0,
};

export function loadUnifiedProgress(): UnifiedProgress {
  const cases = loadProgress();
  const lessons = loadLessonProgress();
  const daily = loadDailyStreak();
  return {
    cases,
    lessons,
    daily,
    totalXp: cases.totalXp + lessons.totalLessonXp + daily.totalDailyXp,
  };
}

/**
 * Single source of truth for progress in the UI.
 * Re-reads local state whenever any progress (case, lesson, daily, cloud sync) changes.
 */
export function useUnifiedProgress(): UnifiedProgress {
  const [state, setState] = useState<UnifiedProgress>(EMPTY);

  useEffect(() => {
    const sync = () => setState(loadUnifiedProgress());
    sync();
    window.addEventListener("anti-vibecoding:progress-updated", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("anti-vibecoding:progress-updated", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return state;
}

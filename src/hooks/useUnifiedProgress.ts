"use client";

import { useEffect, useState } from "react";
import { loadProgress } from "@/engine/simulatorEngine";
import { loadLessonProgress } from "@/engine/lessonProgress";
import type { ProgressState } from "@/types/case";
import type { LessonProgressState } from "@/types/lesson";

export interface UnifiedProgress {
  cases: ProgressState;
  lessons: LessonProgressState;
  /** Arena XP + Lesson XP — the single score used for rank, navbar & leaderboard. */
  totalXp: number;
}

const EMPTY: UnifiedProgress = {
  cases: { completedSlugs: [], flawlessSlugs: [], totalXp: 0, attempts: [] },
  lessons: { completedSlugs: [], totalLessonXp: 0 },
  totalXp: 0,
};

export function loadUnifiedProgress(): UnifiedProgress {
  const cases = loadProgress();
  const lessons = loadLessonProgress();
  return { cases, lessons, totalXp: cases.totalXp + lessons.totalLessonXp };
}

/**
 * Single source of truth for progress in the UI.
 * Re-reads local state whenever any progress (case, lesson, cloud sync) changes.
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

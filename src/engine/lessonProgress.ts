import type { LessonProgressState } from "@/types/lesson";
import { recordLessonCompletionToCloud } from "@/lib/supabase/syncProgress";

const LESSON_PROGRESS_KEY = "anti-vibecoding:lessons:v1";

const EMPTY_LESSON_PROGRESS: LessonProgressState = {
  completedSlugs: [],
  totalLessonXp: 0,
};

function emitProgressUpdated() {
  window.dispatchEvent(new Event("anti-vibecoding:progress-updated"));
}

export function loadLessonProgress(): LessonProgressState {
  if (typeof window === "undefined") {
    return EMPTY_LESSON_PROGRESS;
  }
  try {
    const raw = window.localStorage.getItem(LESSON_PROGRESS_KEY);
    if (!raw) return EMPTY_LESSON_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<LessonProgressState>;
    return {
      completedSlugs: Array.isArray(parsed.completedSlugs)
        ? parsed.completedSlugs
        : [],
      totalLessonXp:
        typeof parsed.totalLessonXp === "number" ? parsed.totalLessonXp : 0,
      lastCompletedSlug: parsed.lastCompletedSlug,
    };
  } catch {
    return EMPTY_LESSON_PROGRESS;
  }
}

export function markLessonCompleted(
  slug: string,
  xpReward: number
): { progress: LessonProgressState; earnedXp: number } {
  const current = loadLessonProgress();
  const alreadyDone = current.completedSlugs.includes(slug);
  const earnedXp = alreadyDone ? 0 : xpReward;

  const updated: LessonProgressState = {
    completedSlugs: alreadyDone
      ? current.completedSlugs
      : [...current.completedSlugs, slug],
    totalLessonXp: current.totalLessonXp + earnedXp,
    lastCompletedSlug: slug,
  };

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(LESSON_PROGRESS_KEY, JSON.stringify(updated));
      emitProgressUpdated();
    } catch {
      // Ignore storage quota errors
    }
    if (!alreadyDone) {
      void recordLessonCompletionToCloud(slug, xpReward);
    }
  }

  return { progress: updated, earnedXp };
}

/** Replaces local lesson progress with the merged cloud state (used after login sync). */
export function overwriteLocalLessonProgress(next: LessonProgressState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LESSON_PROGRESS_KEY, JSON.stringify(next));
    emitProgressUpdated();
  } catch {
    // Ignore storage quota errors
  }
}

export function resetLessonProgress(): LessonProgressState {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(LESSON_PROGRESS_KEY);
      emitProgressUpdated();
    } catch {
      // Ignore
    }
  }
  return EMPTY_LESSON_PROGRESS;
}

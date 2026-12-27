import { loadProgress, overwriteLocalProgress } from "@/engine/simulatorEngine";
import {
  loadLessonProgress,
  overwriteLocalLessonProgress,
} from "@/engine/lessonProgress";
import { syncGuestProgressWithCloud } from "@/lib/supabase/syncProgress";

/**
 * Called right after sign-in / session restore.
 * Merges guest localStorage (cases + lessons) into Supabase and writes the
 * unified cloud state back to localStorage so every device shows the same score.
 */
export async function syncAllProgressOnLogin(): Promise<boolean> {
  const merged = await syncGuestProgressWithCloud(
    loadProgress(),
    loadLessonProgress()
  );
  if (!merged) return false;
  overwriteLocalProgress(merged.cases);
  overwriteLocalLessonProgress(merged.lessons);
  return true;
}

import { CASE_CATALOG } from "@/data/cases";
import { LESSONS } from "@/data/lessons";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { calculateFlawlessBonus } from "@/engine/rankEngine";
import type { CaseAttemptRecord, CaseSlug, ProgressState } from "@/types/case";
import type { LessonProgressState } from "@/types/lesson";

/**
 * Unified cloud sync layer.
 *
 * Source of truth in the cloud:
 *   - public.case_attempts       (one row per run; deduplicated per slug here)
 *   - public.lesson_completions  (unique per user + lesson)
 *   - public.profiles.total_xp   (DERIVED = case XP + lesson XP, recomputed here)
 *
 * XP is always recomputed deterministically from the catalogs, so replays,
 * double inserts or multi-device races can never inflate the score.
 */

type SupabaseClient = NonNullable<ReturnType<typeof getSupabaseBrowserClient>>;

interface DbAttemptRow {
  case_slug: string;
  xp_earned: number;
  flawless: boolean;
  completed_at: string;
}

interface DbLessonRow {
  lesson_slug: string;
  xp_earned: number;
  completed_at: string;
}

export interface UnifiedCloudProgress {
  cases: ProgressState;
  lessons: LessonProgressState;
  totalXp: number;
}

const CASE_META = new Map(CASE_CATALOG.map((c) => [c.slug as string, c]));
const LESSON_META = new Map(LESSONS.map((l) => [l.slug, l]));

// -----------------------------------------------------------------------------
// Deterministic builders
// -----------------------------------------------------------------------------
function buildCaseProgressFromRows(rows: DbAttemptRow[]): ProgressState {
  const completedSet = new Set<CaseSlug>();
  const flawlessSet = new Set<CaseSlug>();
  const attempts: CaseAttemptRecord[] = [];

  const sorted = [...rows].sort((a, b) => b.completed_at.localeCompare(a.completed_at));

  for (const row of sorted) {
    if (!CASE_META.has(row.case_slug)) continue;
    const slug = row.case_slug as CaseSlug;
    completedSet.add(slug);
    if (row.flawless) flawlessSet.add(slug);
    attempts.push({
      slug,
      completedAt: row.completed_at,
      xpEarned: row.xp_earned,
      flawless: row.flawless,
    });
  }

  let totalXp = 0;
  for (const slug of completedSet) {
    const meta = CASE_META.get(slug);
    if (!meta) continue;
    totalXp += meta.xpReward + calculateFlawlessBonus(meta.xpReward, flawlessSet.has(slug));
  }

  return {
    completedSlugs: Array.from(completedSet),
    flawlessSlugs: Array.from(flawlessSet),
    totalXp,
    attempts: attempts.slice(0, 20),
  };
}

function buildLessonProgressFromRows(rows: DbLessonRow[]): LessonProgressState {
  const completed = new Set<string>();
  let totalLessonXp = 0;
  let lastCompletedSlug: string | undefined;
  let lastAt = "";

  for (const row of rows) {
    const meta = LESSON_META.get(row.lesson_slug);
    if (!meta || completed.has(row.lesson_slug)) continue;
    completed.add(row.lesson_slug);
    totalLessonXp += meta.xpReward;
    if (row.completed_at > lastAt) {
      lastAt = row.completed_at;
      lastCompletedSlug = row.lesson_slug;
    }
  }

  return {
    completedSlugs: Array.from(completed),
    totalLessonXp,
    lastCompletedSlug,
  };
}

// -----------------------------------------------------------------------------
// Internal helpers
// -----------------------------------------------------------------------------
async function getSignedInContext(): Promise<{
  supabase: SupabaseClient;
  userId: string;
  email: string | null;
} | null> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  return { supabase, userId: user.id, email: user.email ?? null };
}

async function fetchCloudRows(
  supabase: SupabaseClient,
  userId: string
): Promise<{ caseRows: DbAttemptRow[]; lessonRows: DbLessonRow[] } | null> {
  const [casesRes, lessonsRes] = await Promise.all([
    supabase
      .from("case_attempts")
      .select("case_slug, xp_earned, flawless, completed_at")
      .eq("user_id", userId),
    supabase
      .from("lesson_completions")
      .select("lesson_slug, xp_earned, completed_at")
      .eq("user_id", userId),
  ]);

  if (casesRes.error) return null;

  return {
    caseRows: (casesRes.data ?? []) as DbAttemptRow[],
    // If migration 003 is not applied yet, degrade gracefully to "no lessons"
    lessonRows: lessonsRes.error ? [] : ((lessonsRes.data ?? []) as DbLessonRow[]),
  };
}

/**
 * Re-reads both tables, recomputes the unified XP deterministically and
 * writes it to profiles.total_xp (the value the public leaderboard uses).
 */
async function recomputeAndPushProfile(
  supabase: SupabaseClient,
  userId: string,
  email: string | null
): Promise<UnifiedCloudProgress | null> {
  const rows = await fetchCloudRows(supabase, userId);
  if (!rows) return null;

  const cases = buildCaseProgressFromRows(rows.caseRows);
  const lessons = buildLessonProgressFromRows(rows.lessonRows);
  const totalXp = cases.totalXp + lessons.totalLessonXp;

  await supabase.from("profiles").upsert({
    id: userId,
    email,
    total_xp: totalXp,
    updated_at: new Date().toISOString(),
  });

  return { cases, lessons, totalXp };
}

// -----------------------------------------------------------------------------
// Public API
// -----------------------------------------------------------------------------

/** Persists a completed Arena case run (non-blocking for the UI). */
export async function recordAttemptToCloud(
  slug: CaseSlug,
  xpEarned: number,
  flawless: boolean
): Promise<void> {
  try {
    const ctx = await getSignedInContext();
    if (!ctx) return;

    await ctx.supabase.from("case_attempts").insert({
      user_id: ctx.userId,
      case_slug: slug,
      xp_earned: xpEarned,
      flawless,
    });

    await recomputeAndPushProfile(ctx.supabase, ctx.userId, ctx.email);
  } catch {
    // Non-blocking: local progress remains intact
  }
}

/** Persists a completed visual lesson (idempotent thanks to the unique constraint). */
export async function recordLessonCompletionToCloud(
  slug: string,
  xpEarned: number
): Promise<void> {
  try {
    const ctx = await getSignedInContext();
    if (!ctx) return;

    await ctx.supabase.from("lesson_completions").upsert(
      {
        user_id: ctx.userId,
        lesson_slug: slug,
        xp_earned: xpEarned,
      },
      { onConflict: "user_id,lesson_slug", ignoreDuplicates: true }
    );

    await recomputeAndPushProfile(ctx.supabase, ctx.userId, ctx.email);
  } catch {
    // Non-blocking
  }
}

/**
 * On login: uploads any guest (localStorage) cases AND lessons that the
 * cloud doesn't know yet, then returns the merged unified cloud progress.
 */
export async function syncGuestProgressWithCloud(
  localCases: ProgressState,
  localLessons: LessonProgressState
): Promise<UnifiedCloudProgress | null> {
  try {
    const ctx = await getSignedInContext();
    if (!ctx) return null;
    const { supabase, userId, email } = ctx;

    const rows = await fetchCloudRows(supabase, userId);
    if (!rows) return null;

    // --- Cases: upload missing completions / missing flawless upgrades ---
    const cloudCompleted = new Set(rows.caseRows.map((r) => r.case_slug));
    const cloudFlawless = new Set(
      rows.caseRows.filter((r) => r.flawless).map((r) => r.case_slug)
    );

    const caseInserts = localCases.completedSlugs.flatMap((slug) => {
      const meta = CASE_META.get(slug);
      if (!meta) return [];
      const isFlawless = localCases.flawlessSlugs.includes(slug);
      const missing = !cloudCompleted.has(slug);
      const missingFlawless = isFlawless && !cloudFlawless.has(slug);
      if (!missing && !missingFlawless) return [];
      return [
        {
          user_id: userId,
          case_slug: slug,
          xp_earned: missing
            ? meta.xpReward + calculateFlawlessBonus(meta.xpReward, isFlawless)
            : calculateFlawlessBonus(meta.xpReward, true),
          flawless: isFlawless,
        },
      ];
    });

    if (caseInserts.length > 0) {
      await supabase.from("case_attempts").insert(caseInserts);
    }

    // --- Lessons: upload missing completions ---
    const cloudLessons = new Set(rows.lessonRows.map((r) => r.lesson_slug));
    const lessonInserts = localLessons.completedSlugs.flatMap((slug) => {
      const meta = LESSON_META.get(slug);
      if (!meta || cloudLessons.has(slug)) return [];
      return [{ user_id: userId, lesson_slug: slug, xp_earned: meta.xpReward }];
    });

    if (lessonInserts.length > 0) {
      await supabase
        .from("lesson_completions")
        .upsert(lessonInserts, {
          onConflict: "user_id,lesson_slug",
          ignoreDuplicates: true,
        });
    }

    return await recomputeAndPushProfile(supabase, userId, email);
  } catch {
    return null;
  }
}

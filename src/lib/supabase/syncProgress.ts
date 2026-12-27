import { CASE_CATALOG } from "@/data/cases";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { calculateFlawlessBonus } from "@/engine/rankEngine";
import type { CaseAttemptRecord, CaseSlug, ProgressState } from "@/types/case";

interface DbAttemptRow {
  case_slug: string;
  xp_earned: number;
  flawless: boolean;
  completed_at: string;
}

const VALID_SLUGS = new Set<string>(CASE_CATALOG.map((c) => c.slug));

function buildProgressFromRows(rows: DbAttemptRow[]): ProgressState {
  const completedSet = new Set<CaseSlug>();
  const flawlessSet = new Set<CaseSlug>();
  const attempts: CaseAttemptRecord[] = [];

  for (const row of rows) {
    if (!VALID_SLUGS.has(row.case_slug)) continue;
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

  // Compute deterministic total XP from solved cases + flawless bonuses
  let totalXp = 0;
  for (const slug of completedSet) {
    const meta = CASE_CATALOG.find((c) => c.slug === slug);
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

/**
 * Persists a newly completed attempt to Supabase when the user is signed in.
 */
export async function recordAttemptToCloud(
  slug: CaseSlug,
  xpEarned: number,
  flawless: boolean,
  nextTotalXp: number
): Promise<void> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return;

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    await supabase.from("case_attempts").insert({
      user_id: user.id,
      case_slug: slug,
      xp_earned: xpEarned,
      flawless,
    });

    await supabase.from("profiles").upsert({
      id: user.id,
      email: user.email ?? null,
      total_xp: nextTotalXp,
      updated_at: new Date().toISOString(),
    });
  } catch {
    // Non-blocking: local progress remains intact
  }
}

/**
 * Merges any guest localStorage progress into Supabase on login,
 * then returns the unified cloud ProgressState.
 */
export async function syncGuestProgressWithCloud(
  localProgress: ProgressState
): Promise<ProgressState | null> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return null;

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: existingRows, error } = await supabase
      .from("case_attempts")
      .select("case_slug, xp_earned, flawless, completed_at")
      .eq("user_id", user.id)
      .order("completed_at", { ascending: false });

    if (error) return null;

    const cloudRows: DbAttemptRow[] = (existingRows ?? []) as DbAttemptRow[];
    const cloudCompleted = new Set(cloudRows.map((r) => r.case_slug));
    const cloudFlawless = new Set(
      cloudRows.filter((r) => r.flawless).map((r) => r.case_slug)
    );

    // Upload guest-completed cases that aren't in the cloud yet
    const toInsert: Array<{
      user_id: string;
      case_slug: string;
      xp_earned: number;
      flawless: boolean;
    }> = [];

    for (const slug of localProgress.completedSlugs) {
      const isFlawless = localProgress.flawlessSlugs.includes(slug);
      const needsInsert =
        !cloudCompleted.has(slug) || (isFlawless && !cloudFlawless.has(slug));
      if (!needsInsert) continue;

      const meta = CASE_CATALOG.find((c) => c.slug === slug);
      const base = meta?.xpReward ?? 100;
      const xp = !cloudCompleted.has(slug)
        ? base + calculateFlawlessBonus(base, isFlawless)
        : calculateFlawlessBonus(base, true);

      toInsert.push({
        user_id: user.id,
        case_slug: slug,
        xp_earned: xp,
        flawless: isFlawless,
      });
    }

    if (toInsert.length > 0) {
      await supabase.from("case_attempts").insert(toInsert);
      const mergedRows: DbAttemptRow[] = [
        ...toInsert.map((r) => ({
          case_slug: r.case_slug,
          xp_earned: r.xp_earned,
          flawless: r.flawless,
          completed_at: new Date().toISOString(),
        })),
        ...cloudRows,
      ];
      const merged = buildProgressFromRows(mergedRows);
      await supabase.from("profiles").upsert({
        id: user.id,
        email: user.email ?? null,
        total_xp: merged.totalXp,
        updated_at: new Date().toISOString(),
      });
      return merged;
    }

    return buildProgressFromRows(cloudRows);
  } catch {
    return null;
  }
}

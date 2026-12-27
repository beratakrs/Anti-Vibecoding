import { getTodayDateKey } from "@/data/dailyAudits";

export interface DailyStreakState {
  completedDates: string[];
  currentStreak: number;
  longestStreak: number;
  totalDailyXp: number;
}

const DAILY_STORAGE_KEY = "anti-vibecoding:daily:v1";

const EMPTY_DAILY: DailyStreakState = {
  completedDates: [],
  currentStreak: 0,
  longestStreak: 0,
  totalDailyXp: 0,
};

function offsetDateKey(baseDateKey: string, deltaDays: number): string {
  const [y, m, d] = baseDateKey.split("-").map(Number);
  const dt = new Date(y, (m || 1) - 1, (d || 1) + deltaDays);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const dd = String(dt.getDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

export function computeCurrentStreak(completedDates: string[]): number {
  if (completedDates.length === 0) return 0;
  const set = new Set(completedDates);
  const today = getTodayDateKey();
  const yesterday = offsetDateKey(today, -1);

  let cursor = set.has(today) ? today : set.has(yesterday) ? yesterday : null;
  if (!cursor) return 0;

  let streak = 0;
  while (cursor && set.has(cursor)) {
    streak += 1;
    cursor = offsetDateKey(cursor, -1);
  }
  return streak;
}

export function loadDailyStreak(): DailyStreakState {
  if (typeof window === "undefined") return EMPTY_DAILY;
  try {
    const raw = window.localStorage.getItem(DAILY_STORAGE_KEY);
    if (!raw) return EMPTY_DAILY;
    const parsed = JSON.parse(raw) as Partial<DailyStreakState>;
    const completedDates = Array.isArray(parsed.completedDates)
      ? parsed.completedDates
      : [];
    const currentStreak = computeCurrentStreak(completedDates);
    const longestStreak = Math.max(
      typeof parsed.longestStreak === "number" ? parsed.longestStreak : 0,
      currentStreak
    );
    return {
      completedDates,
      currentStreak,
      longestStreak,
      totalDailyXp:
        typeof parsed.totalDailyXp === "number" ? parsed.totalDailyXp : 0,
    };
  } catch {
    return EMPTY_DAILY;
  }
}

export function markTodayAuditCompleted(xpReward: number): {
  state: DailyStreakState;
  earnedXp: number;
} {
  const today = getTodayDateKey();
  const current = loadDailyStreak();
  const alreadyDone = current.completedDates.includes(today);
  const earnedXp = alreadyDone ? 0 : xpReward;

  const completedDates = alreadyDone
    ? current.completedDates
    : [...current.completedDates, today];

  const currentStreak = computeCurrentStreak(completedDates);
  const longestStreak = Math.max(current.longestStreak, currentStreak);

  const next: DailyStreakState = {
    completedDates,
    currentStreak,
    longestStreak,
    totalDailyXp: current.totalDailyXp + earnedXp,
  };

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(DAILY_STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event("anti-vibecoding:progress-updated"));
    } catch {
      // Ignore
    }
  }

  return { state: next, earnedXp };
}

export function resetDailyStreak(): DailyStreakState {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(DAILY_STORAGE_KEY);
      window.dispatchEvent(new Event("anti-vibecoding:progress-updated"));
    } catch {
      // Ignore
    }
  }
  return EMPTY_DAILY;
}

import type {
  CaseScenario,
  CaseSlug,
  DevToolsSnapshot,
  EvidenceSource,
  FlowGraph,
  ProgressState,
  RankTier,
  SimulatorStage,
} from "@/types/case";
import { calculateFlawlessBonus, getRankForXp } from "./rankEngine";
import { loadLessonProgress } from "./lessonProgress";
import { recordAttemptToCloud } from "@/lib/supabase/syncProgress";

export interface SimulatorState {
  slug: CaseSlug;
  stage: SimulatorStage;
  selectedNodeId: string | null;
  selectedFixId: string | null;
  wrongFixMessage: string | null;
  selectedAiOptionId: string | null;
  wrongAiMessage: string | null;
  evidenceCapturedFrom: EvidenceSource | null;
  mistakeCount: number;
  lastEarnedXp: number;
  lastBonusXp: number;
  rankedUpTo: RankTier | null;
  runCount: number;
}

export function createInitialSimulatorState(slug: CaseSlug): SimulatorState {
  return {
    slug,
    stage: "idle",
    selectedNodeId: "browser",
    selectedFixId: null,
    wrongFixMessage: null,
    selectedAiOptionId: null,
    wrongAiMessage: null,
    evidenceCapturedFrom: null,
    mistakeCount: 0,
    lastEarnedXp: 0,
    lastBonusXp: 0,
    rankedUpTo: null,
    runCount: 0,
  };
}

export function isFixedView(stage: SimulatorStage): boolean {
  return (
    stage === "fix_applied" ||
    stage === "running_fixed" ||
    stage === "fix_verified" ||
    stage === "completed"
  );
}

export function getActiveFlow(scenario: CaseScenario, stage: SimulatorStage): FlowGraph {
  return isFixedView(stage) ? scenario.fixedFlow : scenario.brokenFlow;
}

export function getActiveDevTools(
  scenario: CaseScenario,
  stage: SimulatorStage
): DevToolsSnapshot | null {
  if (stage === "idle" || stage === "running_broken") {
    return null;
  }
  if (stage === "running_fixed" || stage === "fix_verified" || stage === "completed") {
    return scenario.fixedDevTools;
  }
  return scenario.brokenDevTools;
}

export function getDetectiveStepNumber(stage: SimulatorStage): 1 | 2 | 3 | 4 | 5 {
  switch (stage) {
    case "idle":
    case "running_broken":
      return 1;
    case "incident_exposed":
      return 2;
    case "evidence_found":
    case "fix_applied":
    case "running_fixed":
      return 3;
    case "fix_verified":
      return 4;
    case "completed":
      return 5;
  }
}

const PROGRESS_STORAGE_KEY = "anti-vibecoding:progress:v2";

const EMPTY_PROGRESS: ProgressState = {
  completedSlugs: [],
  flawlessSlugs: [],
  totalXp: 0,
  attempts: [],
};

export function loadProgress(): ProgressState {
  if (typeof window === "undefined") {
    return EMPTY_PROGRESS;
  }
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return EMPTY_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      completedSlugs: Array.isArray(parsed.completedSlugs) ? parsed.completedSlugs : [],
      flawlessSlugs: Array.isArray(parsed.flawlessSlugs) ? parsed.flawlessSlugs : [],
      totalXp: typeof parsed.totalXp === "number" ? parsed.totalXp : 0,
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
      lastVisitedSlug: parsed.lastVisitedSlug,
    };
  } catch {
    return EMPTY_PROGRESS;
  }
}

export function markCaseCompleted(
  slug: CaseSlug,
  baseXpReward: number,
  flawless: boolean
): {
  progress: ProgressState;
  xpEarned: number;
  bonusXp: number;
  rankedUpTo: RankTier | null;
} {
  const current = loadProgress();
  // Rank is based on the UNIFIED score (Arena XP + Lesson XP)
  const lessonXp = loadLessonProgress().totalLessonXp;
  const prevRank = getRankForXp(current.totalXp + lessonXp).current;

  const alreadyDone = current.completedSlugs.includes(slug);
  const alreadyFlawless = current.flawlessSlugs.includes(slug);
  const bonusXp = calculateFlawlessBonus(baseXpReward, flawless);

  let xpEarned = 0;
  if (!alreadyDone) {
    xpEarned = baseXpReward + bonusXp;
  } else if (flawless && !alreadyFlawless) {
    // Allow earning the flawless bonus on a clean replay
    xpEarned = bonusXp;
  }

  const nextTotalXp = current.totalXp + xpEarned;
  const nextRank = getRankForXp(nextTotalXp + lessonXp).current;
  const rankedUpTo = nextRank.level > prevRank.level ? nextRank : null;

  const next: ProgressState = {
    completedSlugs: alreadyDone ? current.completedSlugs : [...current.completedSlugs, slug],
    flawlessSlugs:
      flawless && !alreadyFlawless
        ? [...current.flawlessSlugs, slug]
        : current.flawlessSlugs,
    totalXp: nextTotalXp,
    attempts: [
      {
        slug,
        completedAt: new Date().toISOString(),
        xpEarned,
        flawless,
      },
      ...current.attempts,
    ].slice(0, 20),
    lastVisitedSlug: slug,
  };

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event("anti-vibecoding:progress-updated"));
    } catch {
      // Ignore storage quota errors
    }
    void recordAttemptToCloud(slug, xpEarned, flawless);
  }

  return { progress: next, xpEarned, bonusXp, rankedUpTo };
}

export function overwriteLocalProgress(next: ProgressState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event("anti-vibecoding:progress-updated"));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetProgress(): ProgressState {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(PROGRESS_STORAGE_KEY);
      window.dispatchEvent(new Event("anti-vibecoding:progress-updated"));
    } catch {
      // Ignore storage errors
    }
  }
  return EMPTY_PROGRESS;
}

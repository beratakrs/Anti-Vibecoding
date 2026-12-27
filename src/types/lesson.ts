import type { CaseSlug } from "./case";
import type { DevTreeCategory } from "@/data/devTreeData";

export type LessonTier = 0 | 1 | 2 | 3;

export type LessonAvailability = "active" | "coming-soon";

export type VisualPlaygroundType =
  | "client-server-restaurant"
  | "api-json-postman"
  | "f12-xray"
  | "env-vault"
  | "auth-vs-rls"
  | "async-loading-trap"
  | "env-deploy-bridge"
  | "rls-policy-filter"
  | "idor-url-slider"
  | "n-plus-one-meter"
  | "race-condition-duel";

export interface LessonTierMeta {
  tier: LessonTier;
  code: string;
  label: string;
  audience: string;
  description: string;
  accentText: string;
  badgeClass: string;
  borderClass: string;
}

export interface CodeRadarAnnotation {
  id: string;
  lineNumber: number;
  label: string;
  severity: "danger" | "warning" | "safe";
  explanation: string;
}

export interface LessonAnalogyStep {
  headline: string;
  subtitle: string;
  metaphorCards: {
    id: string;
    role: string;
    techName: string;
    emojiOrTag: string;
    description: string;
    visibility: "public" | "private";
  }[];
  keyTakeaway: string;
}

export interface LessonVisualStep {
  title: string;
  instruction: string;
  playgroundType: VisualPlaygroundType;
  ahaNote: string;
}

export interface LessonCodeRadarStep {
  title: string;
  subtitle: string;
  fileName: string;
  codeLines: string[];
  annotations: CodeRadarAnnotation[];
  aiPromptTip: string;
}

export interface LessonReflexQuestion {
  prompt: string;
  options: {
    id: string;
    label: string;
    isCorrect: boolean;
    feedback: string;
  }[];
}

export interface LessonModule {
  slug: string;
  code: string;
  tier: LessonTier;
  availability: LessonAvailability;
  title: string;
  subtitle: string;
  durationMinutes: number;
  xpReward: number;
  devTreeCategory: DevTreeCategory;
  devTreeNodeIds: string[];
  linkedCaseSlug?: CaseSlug;
  /** Only required when availability === "active" */
  analogy?: LessonAnalogyStep;
  visual?: LessonVisualStep;
  codeRadar?: LessonCodeRadarStep;
  reflexCheck?: LessonReflexQuestion;
}

export interface LessonProgressState {
  completedSlugs: string[];
  totalLessonXp: number;
  lastCompletedSlug?: string;
}

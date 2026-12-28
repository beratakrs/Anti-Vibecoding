import type { CaseSlug } from "./case";
import type { DevTreeCategory } from "@/data/devTreeData";

export type LessonDepth = "kesif" | "temel" | "uygulama" | "derinlik";

export type LessonTrackId =
  | "web"
  | "network-api"
  | "security"
  | "database"
  | "systems"
  | "deploy-tools"
  | "ai-eng";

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
  | "race-condition-duel"
  | "ai-hallucination-radar"
  | "prompt-injection-sandbox"
  | "browser-storage-vault"
  | "rate-limit-burst"
  | "db-relation-join"
  | "sql-injection-lab"
  | "password-hash-viewer"
  | "git-time-machine"
  | "cache-hit-miss";

export interface LessonDepthMeta {
  depth: LessonDepth;
  label: string;
  shortTag: string;
  description: string;
  badgeClass: string;
}

export interface LessonTrackMeta {
  id: LessonTrackId;
  title: string;
  shortTitle: string;
  description: string;
  accentHex: string;
  badgeClass: string;
}

export interface LearningPath {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  accentClass: string;
  lessonSlugs: string[];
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
  track: LessonTrackId;
  depth: LessonDepth;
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

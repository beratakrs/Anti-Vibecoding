export type CaseSlug =
  | "broken-button-404"
  | "hidden-admin-button"
  | "localhost-in-production"
  | "f12-api-key-leak"
  | "infinite-loading-cors"
  | "rls-open-database"
  | "idor-invoice-exposure"
  | "n-plus-one-collapse"
  | "coupon-race-condition"
  | "webhook-fake-payment"
  | "ai-prompt-injection-tool"
  | "git-broken-deploy-rollback"
  | "vercel-missing-env-500"
  | "sql-injection-login-bypass"
  | "bot-rate-limit-storm"
  | "cdn-public-cache-leak";

export type CaseDifficulty = "Başlangıç" | "Kolay" | "Orta" | "Zor";

export type TreeDomainId =
  | "client-network"
  | "server-api"
  | "database-rls"
  | "auth-security"
  | "scale-performance";

export type CaseCategory =
  | "Güvenlik & API Key"
  | "Async & HTTP/CORS"
  | "Veritabanı & RLS"
  | "Auth & IDOR"
  | "SQL & Performans"
  | "Concurrency & Transaction";

export type CaseAvailability = "active" | "coming-soon";

/**
 * 4-step Anti-Vibecoding Arena workflow:
 * 1. idle -> running_broken -> incident_exposed         (Adım 1: Olayı Tetikle)
 * 2. incident_exposed -> evidence_found                 (Adım 2: F12 / SQL'de Kanıtı Yakala)
 * 3. evidence_found -> fix_applied -> running_fixed -> fix_verified (Adım 3: Mimari Kararı Ver & Test Et)
 * 4. fix_verified -> completed                          (Adım 4: AI'a Doğru Görevi Ver)
 */
export type SimulatorStage =
  | "idle"
  | "running_broken"
  | "incident_exposed"
  | "evidence_found"
  | "fix_applied"
  | "running_fixed"
  | "fix_verified"
  | "completed";

export type WorkbenchType =
  | "browser-devtools"
  | "sql-studio"
  | "terminal-shell"
  | "server-logs"
  | "ai-trace";

export type EvidenceSource =
  | "network"
  | "sources"
  | "database"
  | "terminal"
  | "server-logs"
  | "ai-trace";

export type NodeLayer = "client" | "edge" | "server" | "database" | "external";

export type NodeHealth = "neutral" | "active" | "danger" | "warning" | "secure";

export interface FlowNode {
  id: string;
  label: string;
  sublabel: string;
  layer: NodeLayer;
  /** Normalized 0..100 coordinates inside the SVG viewBox */
  x: number;
  y: number;
  health: NodeHealth;
  badge?: string;
  inspector: {
    summary: string;
    environment: string;
    exposedData?: string[];
    headers?: Record<string, string>;
    payload?: Record<string, unknown>;
    notes?: string;
  };
}

export interface FlowEdge {
  id: string;
  from: string;
  to: string;
  label: string;
  protocol?: string;
  status: "idle" | "danger" | "warning" | "secure";
  sequence: number;
  dashed?: boolean;
}

export interface FlowGraph {
  nodes: FlowNode[];
  edges: FlowEdge[];
}

export interface NetworkRequestEntry {
  id: string;
  method: "GET" | "POST" | "PUT" | "DELETE" | "OPTIONS";
  url: string;
  domain: string;
  path: string;
  status: number;
  statusText: string;
  durationMs: number;
  size: string;
  initiator: string;
  riskTag?: "SIZINTI" | "YETKİSİZ" | "CORS" | "DARBOĞAZ" | "GÜVENLİ";
  requestHeaders: Array<{
    key: string;
    value: string;
    isEvidence?: boolean;
    evidenceHint?: string;
  }>;
  responseHeaders: Array<{
    key: string;
    value: string;
  }>;
  requestPayload?: string;
  responseBody: string;
}

export interface ConsoleLogEntry {
  id: string;
  level: "info" | "warn" | "error";
  timestamp: string;
  source: string;
  message: string;
}

export interface SourceFile {
  id: string;
  path: string;
  language: "tsx" | "ts" | "sql" | "env";
  runtimeBadge: "Client Bundle (Tarayıcıya İner)" | "Server Route (Gizli)" | "Veritabanı (PostgreSQL)";
  lines: Array<{
    lineNumber: number;
    code: string;
    highlight?: "danger" | "secure" | "neutral";
    isEvidence?: boolean;
    annotation?: string;
  }>;
}

export interface DatabaseQueryInspection {
  tableName: string;
  rlsEnabled: boolean;
  activePolicy: string | null;
  policyStatus: "missing" | "permissive" | "secure";
  executedSql: string;
  durationMs: number;
  rowsReturned: number;
  actorContext: string;
  columns: string[];
  rows: Array<{
    id: string;
    values: string[];
    highlight?: "danger" | "secure" | "neutral";
    isEvidence?: boolean;
    evidenceLabel?: string;
  }>;
  policyWarning?: string;
  isPolicyEvidence?: boolean;
}

export interface TerminalCommandSnapshot {
  id: string;
  command: string;
  label: string;
  cwd?: string;
  lines: Array<{
    text: string;
    tone?: "neutral" | "info" | "warn" | "danger" | "secure";
    isEvidence?: boolean;
    evidenceHint?: string;
  }>;
}

export interface AiTraceSnapshot {
  sessionUser: string;
  userMessage: string;
  systemPrompt: string;
  toolName: string;
  toolArgsJson: string;
  toolArgsIsEvidence?: boolean;
  toolArgsHint?: string;
  toolResultSummary: string;
  status: "leaked" | "secure";
}

export interface DevToolsSnapshot {
  network: NetworkRequestEntry[];
  console: ConsoleLogEntry[];
  sources: SourceFile[];
  database?: DatabaseQueryInspection;
  terminal?: TerminalCommandSnapshot[];
  aiTrace?: AiTraceSnapshot;
}

export interface FixOption {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  isCorrect: boolean;
  codePreview: string;
  wrongFeedback?: string;
  correctFeedback?: string;
}

export interface DirectAiOption {
  id: string;
  label: string;
  toneBadge: string;
  promptText: string;
  isCorrect: boolean;
  feedback: string;
}

export interface MiniAppConfig {
  appName: string;
  urlBar: string;
  promptLabel: string;
  sampleInput: string;
  actionButtonLabel: string;
  brokenOutput: {
    statusBadge: string;
    text: string;
    subtext: string;
  };
  fixedOutput: {
    statusBadge: string;
    text: string;
    subtext: string;
  };
}

export interface PostMortemReport {
  headline: string;
  whatWentWrong: string;
  architecturalRule: string;
  checklist: string[];
  aiAuditPrompt: string;
}

export interface CaseScenario {
  slug: CaseSlug;
  code: string;
  number: number;
  title: string;
  tagline: string;
  category: CaseCategory;
  treeDomainId: TreeDomainId;
  difficulty: CaseDifficulty;
  xpReward: number;
  estimatedMinutes: number;
  availability: CaseAvailability;
  workbenchType?: WorkbenchType;
  defaultDevToolsTab?: "network" | "console" | "sources" | "database";
  briefing: {
    context: string;
    symptom: string;
    mission: string;
  };
  miniApp: MiniAppConfig;
  brokenFlow: FlowGraph;
  fixedFlow: FlowGraph;
  brokenDevTools: DevToolsSnapshot;
  fixedDevTools: DevToolsSnapshot;
  evidencePrompt: {
    instruction: string;
    successTitle: string;
    successDetail: string;
    foundLabel: string;
  };
  fixOptions: FixOption[];
  directAiChallenge: {
    question: string;
    subtitle: string;
    options: DirectAiOption[];
  };
  postMortem: PostMortemReport;
}

export interface CaseCatalogItem {
  slug: CaseSlug;
  code: string;
  number: number;
  title: string;
  tagline: string;
  category: CaseCategory;
  treeDomainId: TreeDomainId;
  difficulty: CaseDifficulty;
  xpReward: number;
  estimatedMinutes: number;
  availability: CaseAvailability;
  workbenchType?: WorkbenchType;
}

export interface CaseAttemptRecord {
  slug: CaseSlug;
  completedAt: string;
  xpEarned: number;
  flawless: boolean;
}

export interface ProgressState {
  completedSlugs: CaseSlug[];
  flawlessSlugs: CaseSlug[];
  totalXp: number;
  attempts: CaseAttemptRecord[];
  lastVisitedSlug?: CaseSlug;
}

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  accent: "sky" | "emerald" | "amber" | "indigo" | "rose";
  isUnlocked: (progress: ProgressState) => boolean;
}

export interface RankTier {
  level: number;
  title: string;
  minXp: number;
  maxXp: number | null;
  tagline: string;
  badgeColor: string;
}

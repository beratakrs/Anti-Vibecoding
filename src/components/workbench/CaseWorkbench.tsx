"use client";

import { FakeDevTools } from "@/components/devtools/FakeDevTools";
import {
  AiTraceWorkbench,
  ServerLogsWorkbench,
  SqlStudioWorkbench,
  TerminalShellWorkbench,
} from "@/components/workbench/SpecializedWorkbenches";
import type {
  DevToolsSnapshot,
  EvidenceSource,
  SimulatorStage,
  WorkbenchType,
} from "@/types/case";

export const WORKBENCH_META: Record<
  WorkbenchType,
  { label: string; shortLabel: string; badgeClass: string }
> = {
  "browser-devtools": {
    label: "Browser F12 DevTools",
    shortLabel: "F12 DevTools",
    badgeClass: "border-white/[0.1] bg-white/[0.04] text-slate-300",
  },
  "sql-studio": {
    label: "PostgreSQL / SQL Studio",
    shortLabel: "SQL Studio",
    badgeClass: "border-white/[0.1] bg-white/[0.04] text-slate-300",
  },
  "terminal-shell": {
    label: "Ubuntu / Bash Terminal",
    shortLabel: "Terminal",
    badgeClass: "border-white/[0.1] bg-white/[0.04] text-slate-300",
  },
  "server-logs": {
    label: "Server Observability & Logs",
    shortLabel: "Server Logs",
    badgeClass: "border-white/[0.1] bg-white/[0.04] text-slate-300",
  },
  "ai-trace": {
    label: "AI Agent Trace Inspector",
    shortLabel: "AI Trace",
    badgeClass: "border-white/[0.1] bg-white/[0.04] text-slate-300",
  },
};

interface CaseWorkbenchProps {
  workbenchType: WorkbenchType;
  snapshot: DevToolsSnapshot | null;
  stage: SimulatorStage;
  defaultTab?: "network" | "console" | "sources" | "database";
  evidenceInstruction: string;
  evidenceCapturedFrom: EvidenceSource | null;
  onCaptureEvidence: (source: EvidenceSource) => void;
}

export function CaseWorkbench({
  workbenchType,
  snapshot,
  stage,
  defaultTab,
  evidenceInstruction,
  evidenceCapturedFrom,
  onCaptureEvidence,
}: CaseWorkbenchProps) {
  const evidenceFound = evidenceCapturedFrom !== null;

  switch (workbenchType) {
    case "sql-studio":
      return (
        <SqlStudioWorkbench
          snapshot={snapshot}
          stage={stage}
          evidenceFound={evidenceFound}
          onCaptureEvidence={onCaptureEvidence}
        />
      );
    case "terminal-shell":
      return (
        <TerminalShellWorkbench
          snapshot={snapshot}
          stage={stage}
          evidenceFound={evidenceFound}
          onCaptureEvidence={onCaptureEvidence}
        />
      );
    case "server-logs":
      return (
        <ServerLogsWorkbench
          snapshot={snapshot}
          stage={stage}
          evidenceFound={evidenceFound}
          onCaptureEvidence={onCaptureEvidence}
        />
      );
    case "ai-trace":
      return (
        <AiTraceWorkbench
          snapshot={snapshot}
          stage={stage}
          evidenceFound={evidenceFound}
          onCaptureEvidence={onCaptureEvidence}
        />
      );
    case "browser-devtools":
    default:
      return (
        <FakeDevTools
          snapshot={snapshot}
          stage={stage}
          defaultTab={defaultTab}
          evidenceInstruction={evidenceInstruction}
          evidenceCapturedFrom={evidenceCapturedFrom}
          onCaptureEvidence={onCaptureEvidence}
        />
      );
  }
}

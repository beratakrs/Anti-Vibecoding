"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { ArrowLeft, HelpCircle } from "lucide-react";
import { getCaseScenario } from "@/data/cases";
import {
  createInitialSimulatorState,
  getActiveDevTools,
  getActiveFlow,
  getDetectiveStepNumber,
  markCaseCompleted,
  type SimulatorState,
} from "@/engine/simulatorEngine";
import type {
  CaseSlug,
  DirectAiOption,
  EvidenceSource,
  FixOption,
} from "@/types/case";
import { SiteNavbar } from "@/components/layout/SiteNavbar";
import { ArchitectureFlow } from "@/components/flow/ArchitectureFlow";
import { MiniAppCard } from "@/components/preview/MiniAppCard";
import { CaseWorkbench, WORKBENCH_META } from "@/components/workbench/CaseWorkbench";
import { AuditFixPanel } from "@/components/audit/AuditFixPanel";
import { DifficultyMark } from "@/components/ui/DifficultyMark";
import { sectionLabel } from "@/components/ui/styles";

const ARENA_STEPS = [
  { num: 1, title: "Tetikle" },
  { num: 2, title: "Kanıtı Bul" },
  { num: 3, title: "Düzelt" },
  { num: 4, title: "AI'a Görev Ver" },
] as const;

interface SimulatorWorkspaceProps {
  slug: CaseSlug;
}

export function SimulatorWorkspace({ slug }: SimulatorWorkspaceProps) {
  const scenario = getCaseScenario(slug);
  const [sim, setSim] = useState<SimulatorState>(() =>
    createInitialSimulatorState(slug)
  );
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    setSim(createInitialSimulatorState(slug));
    setShowHint(false);
  }, [slug]);

  const handleTriggerRequest = useCallback(() => {
    setSim((prev) => {
      if (
        prev.stage === "fix_applied" ||
        prev.stage === "fix_verified" ||
        prev.stage === "completed"
      ) {
        return {
          ...prev,
          stage: "running_fixed",
          runCount: prev.runCount + 1,
        };
      }
      return {
        ...prev,
        stage: "running_broken",
        selectedNodeId: "browser",
        runCount: prev.runCount + 1,
      };
    });
  }, []);

  useEffect(() => {
    if (!scenario) return;

    if (sim.stage === "running_broken") {
      const dangerNode =
        scenario.brokenFlow.nodes.find((n) => n.health === "danger")?.id ??
        scenario.brokenFlow.nodes[scenario.brokenFlow.nodes.length - 1]?.id ??
        null;

      const timer = setTimeout(() => {
        setSim((prev) => ({
          ...prev,
          stage: "incident_exposed",
          selectedNodeId: dangerNode,
        }));
      }, 1150);
      return () => clearTimeout(timer);
    }

    if (sim.stage === "running_fixed") {
      const secureNode =
        scenario.fixedFlow.nodes.find(
          (n) => n.layer === "server" || n.layer === "database"
        )?.id ?? null;

      const timer = setTimeout(() => {
        setSim((prev) => ({
          ...prev,
          stage: prev.selectedAiOptionId ? "completed" : "fix_verified",
          selectedNodeId: secureNode,
        }));
      }, 1150);
      return () => clearTimeout(timer);
    }
  }, [sim.stage, scenario]);

  const handleCaptureEvidence = useCallback((source: EvidenceSource) => {
    setSim((prev) => {
      if (prev.stage !== "incident_exposed") return prev;
      return {
        ...prev,
        stage: "evidence_found",
        evidenceCapturedFrom: source,
      };
    });
  }, []);

  const handleSelectFix = useCallback((option: FixOption) => {
    if (option.isCorrect) {
      setSim((prev) => ({
        ...prev,
        stage: "fix_applied",
        selectedFixId: option.id,
        wrongFixMessage: null,
      }));
    } else {
      setSim((prev) => ({
        ...prev,
        selectedFixId: option.id,
        mistakeCount: prev.mistakeCount + 1,
        wrongFixMessage: option.wrongFeedback ?? "Bu çözüm mimari riski gidermiyor.",
      }));
    }
  }, []);

  const handleSelectAiOption = useCallback(
    (option: DirectAiOption) => {
      if (!scenario) return;
      if (option.isCorrect) {
        setSim((prev) => {
          const flawless = prev.mistakeCount === 0;
          const result = markCaseCompleted(scenario.slug, scenario.xpReward, flawless);
          return {
            ...prev,
            stage: "completed",
            selectedAiOptionId: option.id,
            wrongAiMessage: null,
            lastEarnedXp: result.xpEarned,
            lastBonusXp: result.bonusXp,
            rankedUpTo: result.rankedUpTo,
          };
        });
      } else {
        setSim((prev) => ({
          ...prev,
          selectedAiOptionId: option.id,
          mistakeCount: prev.mistakeCount + 1,
          wrongAiMessage: option.feedback,
        }));
      }
    },
    [scenario]
  );

  const handleReset = useCallback(() => {
    setSim(createInitialSimulatorState(slug));
  }, [slug]);

  if (!scenario) return null;

  const activeFlow = getActiveFlow(scenario, sim.stage);
  const activeDevTools = getActiveDevTools(scenario, sim.stage);
  const currentStep = getDetectiveStepNumber(sim.stage);
  const workbenchType = scenario.workbenchType ?? "browser-devtools";
  const wbMeta = WORKBENCH_META[workbenchType];

  const statusGuidance =
    sim.stage === "idle" || sim.stage === "running_broken"
      ? `Soldaki "${scenario.miniApp.actionButtonLabel}" butonuna basarak olayı tetikle.`
      : sim.stage === "incident_exposed"
      ? `Alttaki ${wbMeta.shortLabel} panelinde işaretli kanıt satırına tıkla.`
      : sim.stage === "evidence_found"
      ? "Kanıt yakalandı. Aşağıdaki mimari çözümlerden doğru olanı seç."
      : sim.stage === "fix_applied" || sim.stage === "running_fixed"
      ? 'Çözüm uygulandı. "Güvenli Akışı Test Et" ile doğrula.'
      : sim.stage === "fix_verified"
      ? "Doğrulandı. Son adım: AI'a doğru mimari görevi ver."
      : "Vaka tamamlandı.";

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100">
      <SiteNavbar />

      {/* Quiet IDE Sub-Header */}
      <div className="border-b border-white/[0.07] bg-[#0D1424]">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/cases"
              className="inline-flex items-center gap-1 text-[12px] text-slate-400 transition-colors hover:text-slate-100"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Vakalar
            </Link>
            <span className="text-slate-700">/</span>
            <span className="font-mono text-[12px] text-slate-400">
              {scenario.code}
            </span>
            <span className="hidden truncate text-[13px] font-medium text-slate-200 sm:inline">
              {scenario.title}
            </span>
          </div>

          {/* Minimal Step Indicator */}
          <ol className="flex items-center gap-4 text-[12px]">
            {ARENA_STEPS.map((step) => {
              const isDone = currentStep > step.num;
              const isCurrent = currentStep === step.num;
              return (
                <li
                  key={step.num}
                  className={`flex items-center gap-1.5 ${
                    isCurrent
                      ? "text-slate-100 font-medium"
                      : isDone
                      ? "text-emerald-400/90"
                      : "text-slate-600"
                  }`}
                >
                  <span className="font-mono text-[11px]">
                    {isDone ? "✓" : `0${step.num}`}
                  </span>
                  <span className="hidden md:inline">{step.title}</span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {/* Quiet Single-Line Status Strip */}
      <div className="border-b border-white/[0.06] bg-[#0B1120]">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 py-2 text-[12.5px] sm:px-6">
          <div className="flex items-center gap-2.5 text-slate-300">
            <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
            <span>{statusGuidance}</span>
          </div>

          <div className="flex items-center gap-4 text-[12px]">
            <span className="font-mono text-[11px] text-slate-500">
              Araç: {wbMeta.shortLabel}
            </span>
            {sim.stage !== "completed" && (
              <button
                type="button"
                onClick={() => setShowHint((p) => !p)}
                className="inline-flex cursor-pointer items-center gap-1 text-slate-400 transition-colors hover:text-slate-100"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                {showHint ? "İpucunu gizle" : "İpucu"}
              </button>
            )}
          </div>
        </div>

        {showHint && sim.stage !== "completed" && (
          <div className="border-t border-white/[0.05] bg-[#0E1627]">
            <div className="mx-auto max-w-[1400px] px-4 py-2 text-[12px] text-slate-400 sm:px-6">
              <span className="text-slate-200 font-medium mr-1.5">İpucu:</span>
              {sim.stage === "idle"
                ? `Sol sütundaki "${scenario.miniApp.actionButtonLabel}" butonuna tıkla.`
                : sim.stage === "incident_exposed"
                ? scenario.evidencePrompt.instruction
                : sim.stage === "evidence_found"
                ? "Sadece arayüzde gizleyen veya kozmetik yama yapan seçenekler tuzaktır; kök nedeni sunucu veya veritabanı katmanında çözen seçeneği seç."
                : "AI'a belirsiz şikâyet yerine dosya, katman ve kural belirten net bir spesifikasyon ver."}
            </div>
          </div>
        )}
      </div>

      {/* Main Arena Layout */}
      <main className="mx-auto max-w-[1400px] px-4 py-5 sm:px-6">
        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12">
          {/* Left Rail: Single Quiet Incident Brief + MiniApp */}
          <aside className="space-y-4 xl:col-span-4">
            <section className="rounded-lg border border-white/[0.08] bg-[#0F1729] divide-y divide-white/[0.06]">
              <div className="p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-500">
                  <span>{scenario.category}</span>
                  <div className="flex items-center gap-3">
                    <DifficultyMark level={scenario.difficulty} />
                    <span>+{scenario.xpReward} XP</span>
                    <span>~{scenario.estimatedMinutes}dk</span>
                  </div>
                </div>
                <h1 className="text-[16px] font-semibold tracking-tight text-slate-100">
                  {scenario.title}
                </h1>
                <p className="text-[13px] leading-relaxed text-slate-400">
                  {scenario.briefing.context}
                </p>
              </div>

              <div className="p-4 space-y-1">
                <div className={sectionLabel}>Belirti</div>
                <p className="text-[13px] leading-relaxed text-slate-300">
                  {scenario.briefing.symptom}
                </p>
              </div>

              <div className="p-4 space-y-1">
                <div className={sectionLabel}>Görev</div>
                <p className="text-[13px] leading-relaxed text-slate-400">
                  {scenario.briefing.mission}
                </p>
              </div>
            </section>

            <MiniAppCard
              config={scenario.miniApp}
              stage={sim.stage}
              onTrigger={handleTriggerRequest}
              onReset={handleReset}
            />
          </aside>

          {/* Main Stage: Flow + Audit/Direct-AI + Domain Workbench */}
          <section className="space-y-4 xl:col-span-8">
            <ArchitectureFlow
              graph={activeFlow}
              stage={sim.stage}
              selectedNodeId={sim.selectedNodeId}
              onSelectNode={(nodeId) =>
                setSim((prev) => ({ ...prev, selectedNodeId: nodeId }))
              }
            />

            <AuditFixPanel
              scenario={scenario}
              stage={sim.stage}
              selectedFixId={sim.selectedFixId}
              wrongFixMessage={sim.wrongFixMessage}
              selectedAiOptionId={sim.selectedAiOptionId}
              wrongAiMessage={sim.wrongAiMessage}
              earnedXp={sim.lastEarnedXp}
              bonusXp={sim.lastBonusXp}
              rankedUpTo={sim.rankedUpTo}
              onSelectFix={handleSelectFix}
              onRetest={handleTriggerRequest}
              onSelectAiOption={handleSelectAiOption}
            />

            <CaseWorkbench
              workbenchType={workbenchType}
              snapshot={activeDevTools}
              stage={sim.stage}
              defaultTab={scenario.defaultDevToolsTab}
              evidenceInstruction={scenario.evidencePrompt.instruction}
              evidenceCapturedFrom={sim.evidenceCapturedFrom}
              onCaptureEvidence={handleCaptureEvidence}
            />
          </section>
        </div>
      </main>
    </div>
  );
}

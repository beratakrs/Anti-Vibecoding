"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Shield,
  AlertCircle,
  Clock,
  ArrowLeft,
  Trophy,
  Compass,
  HelpCircle,
} from "lucide-react";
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

const ARENA_STEPS = [
  { num: 1, title: "Olayı Tetikle" },
  { num: 2, title: "Kanıtı Yakala" },
  { num: 3, title: "Mimariyi Düzelt" },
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
        scenario.fixedFlow.nodes.find((n) => n.layer === "server" || n.layer === "database")
          ?.id ?? null;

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

  const spotlightInstruction =
    sim.stage === "idle" || sim.stage === "running_broken"
      ? `Adım 1/4: Sol alttaki "${scenario.miniApp.actionButtonLabel}" butonuna bas ve sistemin canlıda nasıl kırıldığını izle.`
      : sim.stage === "incident_exposed"
      ? `Adım 2/4: Alttaki ${wbMeta.label} panelinde kırmızı "KANIT — TIKLA" işaretli satıra tıklayarak kök nedeni yakala.`
      : sim.stage === "evidence_found"
      ? `Adım 3/4: Kanıt yakalandı! Aşağıdaki mimari çözüm seçeneklerinden doğru olanı seç.`
      : sim.stage === "fix_applied" || sim.stage === "running_fixed"
      ? `Adım 3/4: Düzeltme uygulandı! Şimdi "Güvenli Akışı Test Et" butonuna basıp doğrulamayı tamamla.`
      : sim.stage === "fix_verified"
      ? `Adım 4/4: Sistem doğrulandı! Son olarak AI'a bu hatayı kalıcı düzelttirecek doğru mimari görevi seç.`
      : `Vaka tamamlandı! Post-mortem özetini inceleyebilir ve AI denetim prompt'unu kopyalayabilirsin.`;

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100">
      <div className="pointer-events-none fixed inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_at_top,rgba(56,189,248,0.09),transparent_65%)]" />
      <SiteNavbar />

      {/* Arena Sub-header: Back link + 4-Step Progress Stepper */}
      <div className="border-b border-slate-400/10 bg-[#0E1629]/90">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-2.5">
          <div className="flex items-center gap-3">
            <Link
              href="/cases"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-500/20 bg-[#121C32] px-2.5 py-1 text-xs text-slate-300 hover:border-sky-400/40 hover:text-slate-100 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Vakalar
            </Link>
            <span className="font-mono text-xs font-semibold text-sky-300">
              {scenario.code}
            </span>
            <span className="text-xs font-medium text-slate-200 hidden sm:inline">
              {scenario.title}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {ARENA_STEPS.map((step) => {
              const isDone = currentStep > step.num;
              const isCurrent = currentStep === step.num;
              return (
                <div
                  key={step.num}
                  className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] transition-all ${
                    isDone
                      ? "border-emerald-400/35 bg-emerald-500/12 text-emerald-200"
                      : isCurrent
                      ? "border-sky-400/45 bg-sky-500/15 text-sky-100"
                      : "border-slate-500/20 bg-[#111B30]/70 text-slate-500"
                  }`}
                >
                  <span
                    className={`flex h-4 w-4 items-center justify-center rounded-full font-mono text-[9px] font-bold ${
                      isDone
                        ? "bg-emerald-400 text-slate-950"
                        : isCurrent
                        ? "bg-sky-400 text-slate-950"
                        : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    {isDone ? "✓" : step.num}
                  </span>
                  <span className="font-medium hidden md:inline">{step.title}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Arena Layout */}
      <main className="relative mx-auto max-w-[1440px] px-4 sm:px-6 py-5 space-y-4">
        {/* Active Spotlight Mission Banner — crystal-clear next action */}
        <div className="rounded-2xl border border-sky-400/35 bg-gradient-to-r from-[#11203B] via-[#101B32] to-[#0D1629] px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-[0_8px_28px_rgba(2,6,23,0.4)]">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky-400/15 text-sky-300 border border-sky-400/35">
              <Compass className="h-4 w-4" />
            </span>
            <p className="text-xs sm:text-sm font-medium text-slate-100 leading-snug">
              {spotlightInstruction}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold ${wbMeta.badgeClass}`}
            >
              Araç: {wbMeta.shortLabel}
            </span>
            {sim.stage !== "completed" && (
              <button
                type="button"
                onClick={() => setShowHint((p) => !p)}
                className="inline-flex items-center gap-1 rounded-lg border border-amber-400/35 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/20 cursor-pointer transition-colors"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                {showHint ? "İpucunu Gizle" : "İpucu"}
              </button>
            )}
          </div>
        </div>

        {showHint && sim.stage !== "completed" && (
          <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-100">
            <strong className="text-amber-200">İpucu:</strong>{" "}
            {sim.stage === "idle"
              ? `Sol sütundaki "${scenario.miniApp.actionButtonLabel}" butonuna tıkla.`
              : sim.stage === "incident_exposed"
              ? scenario.evidencePrompt.instruction
              : sim.stage === "evidence_found"
              ? "Kozmetik veya sadece tarayıcıda gizleme yapan seçenekler tuzaktır; kök nedeni sunucu veya veritabanı katmanında çözen seçeneği seç."
              : "AI'a belirsiz şikayet değil, dosya/katman/kural belirten net mimari spesifikasyon ver."}
          </div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Left Rail: Briefing + MiniApp */}
          <aside className="xl:col-span-4 space-y-4">
            <section className="rounded-2xl border border-slate-400/15 bg-[#111B30]/95 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-md border border-sky-400/30 bg-sky-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-sky-300">
                  <Shield className="h-3 w-3" />
                  {scenario.category}
                </span>
                <div className="flex items-center gap-2 text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1 font-mono text-amber-200">
                    <Trophy className="h-3 w-3 text-amber-300" />+{scenario.xpReward} XP
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />~{scenario.estimatedMinutes}dk
                  </span>
                </div>
              </div>

              <div>
                <h1 className="text-lg font-semibold tracking-tight text-slate-50">
                  {scenario.title}
                </h1>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  {scenario.briefing.context}
                </p>
              </div>

              <div className="rounded-xl border border-rose-400/25 bg-rose-500/8 p-3 space-y-1">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-rose-300">
                  <AlertCircle className="h-3.5 w-3.5" />
                  Canlıdaki Vaka
                </div>
                <p className="text-xs leading-relaxed text-slate-200">
                  {scenario.briefing.symptom}
                </p>
              </div>

              <div className="rounded-xl border border-sky-400/20 bg-sky-500/8 p-3 space-y-1">
                <div className="text-[11px] font-semibold text-sky-300">
                  Mimarın Görevi
                </div>
                <p className="text-xs leading-relaxed text-slate-300">
                  {scenario.briefing.mission}
                </p>
              </div>
            </section>

            <div
              className={`rounded-2xl transition-all ${
                sim.stage === "idle"
                  ? "ring-2 ring-sky-400/55 shadow-[0_0_24px_rgba(56,189,248,0.18)]"
                  : ""
              }`}
            >
              <MiniAppCard
                config={scenario.miniApp}
                stage={sim.stage}
                onTrigger={handleTriggerRequest}
                onReset={handleReset}
              />
            </div>
          </aside>

          {/* Main Stage: Flow Canvas + Audit/Direct-AI Panel + Domain-Specific Workbench */}
          <section className="xl:col-span-8 space-y-4">
            <ArchitectureFlow
              graph={activeFlow}
              stage={sim.stage}
              selectedNodeId={sim.selectedNodeId}
              onSelectNode={(nodeId) =>
                setSim((prev) => ({ ...prev, selectedNodeId: nodeId }))
              }
            />

            <div
              className={`rounded-2xl transition-all ${
                sim.stage === "evidence_found" || sim.stage === "fix_verified"
                  ? "ring-2 ring-sky-400/55 shadow-[0_0_24px_rgba(56,189,248,0.16)]"
                  : ""
              }`}
            >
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
            </div>

            <div
              className={`rounded-2xl transition-all ${
                sim.stage === "incident_exposed"
                  ? "ring-2 ring-rose-400/60 shadow-[0_0_28px_rgba(244,63,94,0.18)]"
                  : ""
              }`}
            >
              <CaseWorkbench
                workbenchType={workbenchType}
                snapshot={activeDevTools}
                stage={sim.stage}
                defaultTab={scenario.defaultDevToolsTab}
                evidenceInstruction={scenario.evidencePrompt.instruction}
                evidenceCapturedFrom={sim.evidenceCapturedFrom}
                onCaptureEvidence={handleCaptureEvidence}
              />
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

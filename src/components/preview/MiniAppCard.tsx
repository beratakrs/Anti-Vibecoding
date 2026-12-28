"use client";

import { Play, RotateCcw, Loader2 } from "lucide-react";
import type { MiniAppConfig, SimulatorStage } from "@/types/case";
import { primaryButton, secondaryButton } from "@/components/ui/styles";

interface MiniAppCardProps {
  config: MiniAppConfig;
  stage: SimulatorStage;
  onTrigger: () => void;
  onReset: () => void;
}

export function MiniAppCard({
  config,
  stage,
  onTrigger,
  onReset,
}: MiniAppCardProps) {
  const isRunning = stage === "running_broken" || stage === "running_fixed";
  const showBrokenResult =
    stage === "incident_exposed" || stage === "evidence_found";
  const showFixedResult = stage === "fix_verified" || stage === "completed";
  const readyToRetest = stage === "fix_applied";

  const buttonLabel = isRunning
    ? "İstek gönderiliyor…"
    : readyToRetest
    ? "Düzeltmeyi test et"
    : showFixedResult
    ? "Tekrar çalıştır"
    : config.actionButtonLabel;

  const isPrimaryAction = stage === "idle" || readyToRetest;

  return (
    <div
      className={`overflow-hidden rounded-lg border bg-[#0F1729] transition-colors ${
        isPrimaryAction ? "border-white/25" : "border-white/[0.08]"
      }`}
    >
      {/* Minimal Browser Top Bar */}
      <div className="flex items-center justify-between gap-2 border-b border-white/[0.06] bg-[#0B1222] px-3 py-2">
        <span className="truncate font-mono text-[11px] text-slate-500">
          {config.urlBar}
        </span>
        <button
          type="button"
          onClick={onReset}
          title="Simülasyonu sıfırla"
          className="cursor-pointer rounded p-1 text-slate-500 transition-colors hover:text-slate-200"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Body */}
      <div className="space-y-3 p-4">
        <div className="flex items-baseline justify-between">
          <span className="text-[13px] font-medium text-slate-200">
            {config.appName}
          </span>
          <span className="font-mono text-[10px] text-slate-600">
            simülasyon
          </span>
        </div>

        <div className="space-y-1">
          <div className="text-[11px] text-slate-500">{config.promptLabel}</div>
          <div className="rounded border border-white/[0.07] bg-[#090F1E] p-2.5 font-mono text-[12px] leading-relaxed text-slate-300">
            {config.sampleInput}
          </div>
        </div>

        <button
          type="button"
          disabled={isRunning}
          onClick={onTrigger}
          className={`w-full justify-center disabled:opacity-60 ${
            isPrimaryAction ? primaryButton : secondaryButton
          }`}
        >
          {isRunning ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Play className="h-3.5 w-3.5" />
          )}
          {buttonLabel}
        </button>

        {/* Broken Output */}
        {showBrokenResult && (
          <div className="space-y-1.5 border-l-2 border-rose-500/70 pl-3 text-[12px]">
            <div className="font-mono text-[11px] text-rose-400">
              {config.brokenOutput.statusBadge}
            </div>
            <pre className="whitespace-pre-wrap font-sans text-slate-200 leading-relaxed">
              {config.brokenOutput.text}
            </pre>
            <p className="text-[11.5px] text-slate-400">
              {config.brokenOutput.subtext}
            </p>
          </div>
        )}

        {/* Fixed Output */}
        {showFixedResult && (
          <div className="space-y-1.5 border-l-2 border-emerald-500/70 pl-3 text-[12px]">
            <div className="font-mono text-[11px] text-emerald-400">
              {config.fixedOutput.statusBadge}
            </div>
            <pre className="whitespace-pre-wrap font-sans text-slate-200 leading-relaxed">
              {config.fixedOutput.text}
            </pre>
            <p className="text-[11.5px] text-slate-400">
              {config.fixedOutput.subtext}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

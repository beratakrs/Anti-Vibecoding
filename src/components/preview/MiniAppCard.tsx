"use client";

import { Play, RotateCcw, Sparkles, CheckCircle2, AlertTriangle, Loader2 } from "lucide-react";
import type { MiniAppConfig, SimulatorStage } from "@/types/case";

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
    ? "İstek Gönderiliyor..."
    : readyToRetest
    ? "Düzeltmeyi Test Et"
    : showFixedResult
    ? "Tekrar Çalıştır"
    : config.actionButtonLabel;

  return (
    <div className="flex flex-col rounded-2xl border border-slate-400/15 bg-[#111B30]/95 overflow-hidden">
      {/* Simulated Browser Chrome */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-400/12 bg-[#152038] px-3.5 py-2">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-600/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-slate-600/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-slate-600/80" />
        </div>
        <div className="flex-1 truncate rounded-md border border-slate-400/12 bg-[#0B1120]/80 px-2.5 py-0.5 font-mono text-[11px] text-slate-400">
          {config.urlBar}
        </div>
        <button
          type="button"
          onClick={onReset}
          title="Simülasyonu sıfırla"
          className="rounded-md p-1 text-slate-400 hover:bg-slate-700/50 hover:text-slate-200 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Mini App Body */}
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-400/25">
              <Sparkles className="h-3.5 w-3.5" />
            </div>
            <span className="text-xs font-semibold text-slate-100">
              {config.appName}
            </span>
          </div>
          <span className="rounded bg-slate-800/80 px-2 py-0.5 font-mono text-[10px] text-slate-400 border border-slate-600/25">
            Canlı Önizleme
          </span>
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-medium text-slate-400">
            {config.promptLabel}
          </label>
          <div className="rounded-xl border border-slate-400/15 bg-[#0B1120]/75 p-2.5 text-xs leading-relaxed text-slate-300">
            {config.sampleInput}
          </div>
        </div>

        <button
          type="button"
          disabled={isRunning}
          onClick={onTrigger}
          className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all cursor-pointer disabled:opacity-60 ${
            readyToRetest
              ? "bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-[0_0_20px_rgba(52,211,153,0.3)]"
              : stage === "idle"
              ? "bg-sky-400 text-slate-950 hover:bg-sky-300 shadow-[0_0_20px_rgba(56,189,248,0.28)]"
              : "bg-slate-800 text-slate-100 border border-slate-600/40 hover:bg-slate-700"
          }`}
        >
          {isRunning ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Play className="h-3.5 w-3.5 fill-current" />
          )}
          {buttonLabel}
        </button>

        {/* Simulated App Output */}
        {showBrokenResult && (
          <div className="rounded-xl border border-rose-400/30 bg-rose-500/8 p-3 space-y-1.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-rose-300">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              {config.brokenOutput.statusBadge}
            </div>
            <pre className="whitespace-pre-wrap font-sans text-xs text-slate-200 leading-relaxed">
              {config.brokenOutput.text}
            </pre>
            <p className="text-[11px] text-rose-200/80 pt-1 border-t border-rose-400/15">
              {config.brokenOutput.subtext}
            </p>
          </div>
        )}

        {showFixedResult && (
          <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/10 p-3 space-y-1.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              {config.fixedOutput.statusBadge}
            </div>
            <pre className="whitespace-pre-wrap font-sans text-xs text-slate-100 leading-relaxed">
              {config.fixedOutput.text}
            </pre>
            <p className="text-[11px] text-emerald-200/85 pt-1 border-t border-emerald-400/15">
              {config.fixedOutput.subtext}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

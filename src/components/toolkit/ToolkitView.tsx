"use client";

import { useState } from "react";
import { KeyRound, Rocket, Wrench } from "lucide-react";
import { PromptVault } from "./PromptVault";
import { PreFlightChecklist } from "./PreFlightChecklist";

type ToolkitTab = "prompts" | "preflight";

export function ToolkitView() {
  const [activeTab, setActiveTab] = useState<ToolkitTab>("prompts");

  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      {/* Header & Tabs */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-500/10 px-3 py-0.5 text-[11px] font-semibold text-sky-200">
            <Wrench className="h-3.5 w-3.5" />
            Mimarın Günlük Araç Kutusu
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-50">
            Denetim Araçları
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Kendi gerçek projende Cursor/Claude&apos;a vereceğin denetim prompt&apos;ları ve
            canlıya çıkış öncesi 12 kritik güvenlik kontrolü.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-400/15 bg-[#0D1528] p-1.5 self-start">
          <button
            type="button"
            onClick={() => setActiveTab("prompts")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "prompts"
                ? "bg-sky-400 text-slate-950 shadow-sm"
                : "text-slate-300 hover:text-white"
            }`}
          >
            <KeyRound className="h-3.5 w-3.5" />
            AI Prompt Kasası
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("preflight")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "preflight"
                ? "bg-emerald-400 text-slate-950 shadow-sm"
                : "text-slate-300 hover:text-white"
            }`}
          >
            <Rocket className="h-3.5 w-3.5" />
            Canlıya Çıkış Kontrolü
          </button>
        </div>
      </div>

      {/* Active Tab Body */}
      {activeTab === "prompts" ? <PromptVault /> : <PreFlightChecklist />}
    </div>
  );
}

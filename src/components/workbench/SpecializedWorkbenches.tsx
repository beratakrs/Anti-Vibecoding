"use client";

import { useState } from "react";
import {
  Bot,
  Database,
  Lock,
  Server,
  Terminal,
  Unlock,
} from "lucide-react";
import type {
  DevToolsSnapshot,
  EvidenceSource,
  SimulatorStage,
  SourceFile,
} from "@/types/case";

interface SpecializedWorkbenchProps {
  snapshot: DevToolsSnapshot | null;
  stage: SimulatorStage;
  evidenceFound: boolean;
  onCaptureEvidence: (source: EvidenceSource) => void;
}

/* Shared helper: quiet IDE source code view */
function SourceCodePanel({
  sources,
  canCapture,
  evidenceFound,
  onCapture,
}: {
  sources: SourceFile[];
  canCapture: boolean;
  evidenceFound: boolean;
  onCapture: () => void;
}) {
  const file = sources[0];
  if (!file) return null;

  return (
    <div className="overflow-hidden rounded border border-white/[0.07] bg-[#080D19]">
      <div className="flex items-center justify-between border-b border-white/[0.06] px-3 py-1.5 font-mono text-[11px] text-slate-500">
        <span>{file.path}</span>
        <span>{file.runtimeBadge}</span>
      </div>
      <div className="overflow-x-auto py-1.5 font-mono text-[12px]">
        {file.lines.map((line) => {
          const isEvidenceLine = Boolean(line.isEvidence);
          const clickable = canCapture && isEvidenceLine;

          return (
            <div
              key={line.lineNumber}
              onClick={() => {
                if (clickable) onCapture();
              }}
              className={`flex items-start justify-between gap-3 px-3 py-[3px] transition-colors ${
                clickable
                  ? "cursor-pointer border-l-2 border-rose-500 bg-rose-500/10 text-rose-100 hover:bg-rose-500/18"
                  : line.highlight === "danger"
                  ? "bg-rose-500/[0.07] text-rose-200"
                  : line.highlight === "secure"
                  ? "bg-emerald-500/[0.07] text-emerald-200"
                  : "text-slate-300"
              }`}
            >
              <div className="flex min-w-0 items-start gap-3">
                <span className="w-4 shrink-0 select-none text-right text-slate-600">
                  {line.lineNumber}
                </span>
                <span className="whitespace-pre">{line.code || " "}</span>
              </div>
              {isEvidenceLine && (
                <span
                  className={`shrink-0 font-mono text-[10px] ${
                    evidenceFound ? "text-emerald-400" : "text-rose-400 font-semibold"
                  }`}
                >
                  {evidenceFound ? "✓ kanıt" : "kanıtı seç →"}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================================
 * 1. SQL & RLS STUDIO WORKBENCH
 * ============================================================================ */
export function SqlStudioWorkbench({
  snapshot,
  stage,
  evidenceFound,
  onCaptureEvidence,
}: SpecializedWorkbenchProps) {
  const [tab, setTab] = useState<"sql" | "code">("sql");
  const canCapture = stage === "incident_exposed" && !evidenceFound;
  const db = snapshot?.database;

  return (
    <section
      className={`overflow-hidden rounded-lg border bg-[#0F1729] transition-colors ${
        canCapture ? "border-white/25" : "border-white/[0.08]"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] bg-[#0B1222] px-4 py-2">
        <div className="flex items-center gap-2 text-[12px] font-medium text-slate-200">
          <Database className="h-3.5 w-3.5 text-slate-400" />
          <span>PostgreSQL / SQL Studio</span>
        </div>

        <div className="flex items-center gap-4 text-[12px]">
          {(
            [
              { id: "sql", label: "Sorgu & RLS" },
              { id: "code", label: "Kaynak kod" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`cursor-pointer transition-colors ${
                tab === t.id
                  ? "text-slate-100 underline decoration-slate-300 underline-offset-[10px]"
                  : "text-slate-500 hover:text-slate-300"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4">
        {!snapshot ? (
          <div className="py-10 text-center text-[12.5px] text-slate-500">
            Sol taraftan olayı tetiklediğinde çalışan SQL sorgusu, RLS politikası ve dönen satırlar burada görünür.
          </div>
        ) : tab === "code" || !db ? (
          <SourceCodePanel
            sources={snapshot.sources}
            canCapture={canCapture}
            evidenceFound={evidenceFound}
            onCapture={() => onCaptureEvidence("sources")}
          />
        ) : (
          <div className="space-y-4">
            {/* RLS Status Row */}
            <div
              onClick={() => {
                if (canCapture && db.isPolicyEvidence) {
                  onCaptureEvidence("database");
                }
              }}
              className={`flex flex-wrap items-center justify-between gap-3 rounded border px-3.5 py-2.5 text-[12px] transition-colors ${
                canCapture && db.isPolicyEvidence
                  ? "cursor-pointer border-rose-500/60 bg-rose-500/10 hover:bg-rose-500/15"
                  : db.policyStatus === "secure"
                  ? "border-white/[0.08] bg-[#0B1222]"
                  : "border-rose-500/30 bg-rose-500/[0.06]"
              }`}
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 text-slate-200">
                  {db.rlsEnabled && db.policyStatus === "secure" ? (
                    <Lock className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Unlock className="h-3.5 w-3.5 text-rose-400" />
                  )}
                  <span className="font-mono">{db.tableName}</span>
                  <span className="text-slate-500">·</span>
                  <span className="text-slate-400">
                    RLS {db.rlsEnabled ? "açık" : "kapalı"}
                  </span>
                </div>
                <div className="font-mono text-[11px] text-slate-400">
                  {db.activePolicy ?? "Politika tanımlı değil"}
                </div>
                {db.policyWarning && (
                  <div className="text-[11.5px] text-rose-300/90">
                    {db.policyWarning}
                  </div>
                )}
              </div>

              {canCapture && db.isPolicyEvidence && (
                <span className="font-mono text-[11px] font-semibold text-rose-400">
                  kanıtı seç →
                </span>
              )}
            </div>

            {/* Executed SQL */}
            <div className="rounded border border-white/[0.07] bg-[#080D19] p-3 font-mono text-[11.5px] space-y-1.5">
              <div className="flex items-center justify-between text-[10.5px] text-slate-500">
                <span>{db.actorContext}</span>
                <span>
                  {db.durationMs} ms · {db.rowsReturned} satır
                </span>
              </div>
              <pre className="whitespace-pre-wrap text-slate-200">{db.executedSql}</pre>
            </div>

            {/* Rows Table */}
            <div className="overflow-x-auto rounded border border-white/[0.07] bg-[#080D19]">
              <table className="w-full text-left font-mono text-[11.5px]">
                <thead className="border-b border-white/[0.06] text-slate-500">
                  <tr>
                    {db.columns.map((col) => (
                      <th key={col} className="px-3 py-2 font-medium">
                        {col}
                      </th>
                    ))}
                    <th className="px-3 py-2 text-right font-medium">Not</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {db.rows.map((row) => {
                    const clickable = canCapture && Boolean(row.isEvidence);
                    return (
                      <tr
                        key={row.id}
                        onClick={() => {
                          if (clickable) onCaptureEvidence("database");
                        }}
                        className={`transition-colors ${
                          clickable
                            ? "cursor-pointer bg-rose-500/12 text-rose-100 hover:bg-rose-500/20"
                            : row.highlight === "danger"
                            ? "bg-rose-500/[0.06] text-rose-200"
                            : row.highlight === "secure"
                            ? "bg-emerald-500/[0.06] text-emerald-200"
                            : "text-slate-300"
                        }`}
                      >
                        {row.values.map((val, idx) => (
                          <td key={idx} className="whitespace-nowrap px-3 py-2">
                            {val}
                          </td>
                        ))}
                        <td className="whitespace-nowrap px-3 py-2 text-right">
                          {clickable ? (
                            <span className="font-semibold text-rose-400">
                              kanıtı seç →
                            </span>
                          ) : row.evidenceLabel ? (
                            <span className="text-slate-400">
                              {row.evidenceLabel}
                            </span>
                          ) : (
                            <span className="text-slate-600">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/* ============================================================================
 * 2. TERMINAL / UBUNTU SHELL WORKBENCH
 * ============================================================================ */
export function TerminalShellWorkbench({
  snapshot,
  stage,
  evidenceFound,
  onCaptureEvidence,
}: SpecializedWorkbenchProps) {
  const [selectedCmdId, setSelectedCmdId] = useState<string | null>(null);
  const canCapture = stage === "incident_exposed" && !evidenceFound;
  const commands = snapshot?.terminal ?? [];
  const activeCmd =
    commands.find((c) => c.id === selectedCmdId) ?? commands[0] ?? null;

  return (
    <section
      className={`overflow-hidden rounded-lg border bg-[#0F1729] transition-colors ${
        canCapture ? "border-white/25" : "border-white/[0.08]"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] bg-[#0B1222] px-4 py-2">
        <div className="flex items-center gap-2 font-mono text-[12px] text-slate-300">
          <Terminal className="h-3.5 w-3.5 text-slate-400" />
          <span>ubuntu@prod-server:~</span>
        </div>
        <span className="font-mono text-[11px] text-slate-500">bash</span>
      </div>

      <div className="space-y-3 p-4">
        {!snapshot || commands.length === 0 ? (
          <div className="py-10 text-center font-mono text-[12px] text-slate-500">
            $ Sol taraftan olayı tetikle — terminal komutları burada açılır.
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2">
              {commands.map((cmd) => {
                const isSelected = activeCmd?.id === cmd.id;
                return (
                  <button
                    key={cmd.id}
                    type="button"
                    onClick={() => setSelectedCmdId(cmd.id)}
                    className={`cursor-pointer rounded border px-2.5 py-1 font-mono text-[11.5px] transition-colors ${
                      isSelected
                        ? "border-white/25 bg-white/[0.07] text-slate-100"
                        : "border-white/[0.08] bg-transparent text-slate-400 hover:border-white/20 hover:text-slate-200"
                    }`}
                  >
                    $ {cmd.command}
                  </button>
                );
              })}
            </div>

            {activeCmd && (
              <div className="overflow-x-auto rounded border border-white/[0.07] bg-[#070B16] p-3.5 font-mono text-[12px] space-y-1">
                <div className="mb-2 text-slate-500">
                  ubuntu@app:{activeCmd.cwd ?? "~/project"}${" "}
                  <span className="text-slate-200">{activeCmd.command}</span>
                </div>

                {activeCmd.lines.map((line, idx) => {
                  const clickable = canCapture && Boolean(line.isEvidence);
                  return (
                    <div
                      key={idx}
                      onClick={() => {
                        if (clickable) onCaptureEvidence("terminal");
                      }}
                      className={`flex items-center justify-between gap-3 rounded px-2 py-1 transition-colors ${
                        clickable
                          ? "cursor-pointer border-l-2 border-rose-500 bg-rose-500/12 text-rose-100 hover:bg-rose-500/20"
                          : line.tone === "danger"
                          ? "text-rose-300"
                          : line.tone === "warn"
                          ? "text-amber-300/90"
                          : line.tone === "secure"
                          ? "text-emerald-300"
                          : line.tone === "info"
                          ? "text-slate-400"
                          : "text-slate-300"
                      }`}
                    >
                      <span className="whitespace-pre">{line.text}</span>
                      {clickable && (
                        <span className="shrink-0 font-semibold text-[10.5px] text-rose-400">
                          kanıtı seç →
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}

/* ============================================================================
 * 3. SERVER OBSERVABILITY & LOGS WORKBENCH
 * ============================================================================ */
export function ServerLogsWorkbench({
  snapshot,
  stage,
  evidenceFound,
  onCaptureEvidence,
}: SpecializedWorkbenchProps) {
  const [tab, setTab] = useState<"trace" | "code">("trace");
  const canCapture = stage === "incident_exposed" && !evidenceFound;
  const req = snapshot?.network[0];

  return (
    <section
      className={`overflow-hidden rounded-lg border bg-[#0F1729] transition-colors ${
        canCapture ? "border-white/25" : "border-white/[0.08]"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] bg-[#0B1222] px-4 py-2">
        <div className="flex items-center gap-2 text-[12px] font-medium text-slate-200">
          <Server className="h-3.5 w-3.5 text-slate-400" />
          <span>Server Logs &amp; Trace</span>
        </div>

        <div className="flex items-center gap-4 text-[12px]">
          {(
            [
              { id: "trace", label: "İstek & Loglar" },
              { id: "code", label: "Sunucu kodu" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`cursor-pointer transition-colors ${
                tab === t.id
                  ? "text-slate-100 underline decoration-slate-300 underline-offset-[10px]"
                  : "text-slate-500 hover:text-slate-300"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4">
        {!snapshot ? (
          <div className="py-10 text-center text-[12.5px] text-slate-500">
            Sol taraftan isteği tetiklediğinde sunucuya gelen başlıklar, loglar ve route kodu burada görünür.
          </div>
        ) : tab === "code" ? (
          <SourceCodePanel
            sources={snapshot.sources}
            canCapture={canCapture}
            evidenceFound={evidenceFound}
            onCapture={() => onCaptureEvidence("sources")}
          />
        ) : (
          <div className="space-y-4">
            {req && (
              <div className="space-y-3 rounded border border-white/[0.07] bg-[#080D19] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[12px]">
                  <span className="text-slate-200">
                    {req.method} {req.path}
                  </span>
                  <span
                    className={
                      req.riskTag === "GÜVENLİ"
                        ? "text-emerald-400"
                        : "text-rose-400"
                    }
                  >
                    {req.status} {req.statusText} · {req.durationMs}ms
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="text-[10.5px] uppercase tracking-wider text-slate-500">
                    Gelen başlıklar
                  </div>
                  {req.requestHeaders.map((h) => {
                    const clickable = canCapture && Boolean(h.isEvidence);
                    return (
                      <div
                        key={h.key}
                        onClick={() => {
                          if (clickable) onCaptureEvidence("server-logs");
                        }}
                        className={`flex flex-wrap items-center justify-between gap-2 rounded px-2.5 py-1.5 font-mono text-[11.5px] transition-colors ${
                          clickable
                            ? "cursor-pointer border-l-2 border-rose-500 bg-rose-500/12 text-rose-100 hover:bg-rose-500/20"
                            : "bg-white/[0.02] text-slate-300"
                        }`}
                      >
                        <div>
                          <span className="text-slate-500">{h.key}: </span>
                          <span>{h.value}</span>
                        </div>
                        {clickable && (
                          <span className="font-semibold text-[10.5px] text-rose-400">
                            kanıtı seç →
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="space-y-1">
                  <div className="text-[10.5px] uppercase tracking-wider text-slate-500">
                    Yanıt
                  </div>
                  <pre className="overflow-x-auto rounded border border-white/[0.05] bg-[#050811] p-2.5 font-mono text-[11px] text-slate-300 whitespace-pre-wrap">
                    {req.responseBody}
                  </pre>
                </div>
              </div>
            )}

            <div className="rounded border border-white/[0.07] bg-[#080D19] p-3 font-mono text-[11px] space-y-1">
              <div className="text-[10px] uppercase tracking-wider text-slate-600">
                Runtime logları
              </div>
              {snapshot.console.map((log) => (
                <div
                  key={log.id}
                  className={
                    log.level === "error"
                      ? "text-rose-300/90"
                      : log.level === "warn"
                      ? "text-amber-300/90"
                      : "text-slate-400"
                  }
                >
                  [{log.timestamp}] {log.source}: {log.message}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/* ============================================================================
 * 4. AI AGENT TRACE INSPECTOR WORKBENCH
 * ============================================================================ */
export function AiTraceWorkbench({
  snapshot,
  stage,
  evidenceFound,
  onCaptureEvidence,
}: SpecializedWorkbenchProps) {
  const [tab, setTab] = useState<"trace" | "code">("trace");
  const canCapture = stage === "incident_exposed" && !evidenceFound;
  const trace = snapshot?.aiTrace;

  return (
    <section
      className={`overflow-hidden rounded-lg border bg-[#0F1729] transition-colors ${
        canCapture ? "border-white/25" : "border-white/[0.08]"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] bg-[#0B1222] px-4 py-2">
        <div className="flex items-center gap-2 text-[12px] font-medium text-slate-200">
          <Bot className="h-3.5 w-3.5 text-slate-400" />
          <span>AI Agent Trace</span>
        </div>

        <div className="flex items-center gap-4 text-[12px]">
          {(
            [
              { id: "trace", label: "Tool çağrısı" },
              { id: "code", label: "Tool kodu" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`cursor-pointer transition-colors ${
                tab === t.id
                  ? "text-slate-100 underline decoration-slate-300 underline-offset-[10px]"
                  : "text-slate-500 hover:text-slate-300"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4">
        {!snapshot ? (
          <div className="py-10 text-center text-[12.5px] text-slate-500">
            Sol taraftan mesajı gönderdiğinde LLM&apos;in hangi tool&apos;u hangi parametreyle çağırdığı burada görünür.
          </div>
        ) : tab === "code" || !trace ? (
          <SourceCodePanel
            sources={snapshot.sources}
            canCapture={canCapture}
            evidenceFound={evidenceFound}
            onCapture={() => onCaptureEvidence("sources")}
          />
        ) : (
          <div className="space-y-3 font-mono text-[12px]">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="rounded border border-white/[0.07] bg-[#080D19] p-3 space-y-1">
                <div className="text-[10px] uppercase tracking-wider text-slate-500">
                  Sunucu oturumu
                </div>
                <div className="text-slate-200">{trace.sessionUser}</div>
              </div>
              <div className="rounded border border-white/[0.07] bg-[#080D19] p-3 space-y-1">
                <div className="text-[10px] uppercase tracking-wider text-slate-500">
                  Kullanıcı mesajı
                </div>
                <div className="text-[11.5px] text-slate-300">
                  {trace.userMessage}
                </div>
              </div>
            </div>

            <div
              onClick={() => {
                if (canCapture && trace.toolArgsIsEvidence) {
                  onCaptureEvidence("ai-trace");
                }
              }}
              className={`rounded border p-3.5 space-y-2 transition-colors ${
                canCapture && trace.toolArgsIsEvidence
                  ? "cursor-pointer border-rose-500/60 bg-rose-500/10 hover:bg-rose-500/16"
                  : trace.status === "secure"
                  ? "border-white/[0.08] bg-[#080D19]"
                  : "border-rose-500/30 bg-rose-500/[0.06]"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-slate-200">
                  tool_call: <strong>{trace.toolName}</strong>
                </span>
                {canCapture && trace.toolArgsIsEvidence && (
                  <span className="text-[11px] font-semibold text-rose-400">
                    kanıtı seç →
                  </span>
                )}
              </div>
              <pre className="rounded bg-[#050811] p-2.5 text-[11.5px] text-slate-200 whitespace-pre-wrap">
                {trace.toolArgsJson}
              </pre>
              {trace.toolArgsHint && (
                <p className="font-sans text-[12px] text-rose-300/90">
                  {trace.toolArgsHint}
                </p>
              )}
            </div>

            <div className="rounded border border-white/[0.07] bg-[#080D19] px-3 py-2 text-[11.5px] text-slate-400">
              Çıktı: <span className="text-slate-200">{trace.toolResultSummary}</span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Code2,
  Database,
  Lock,
  Radio,
  Server,
  ShieldAlert,
  ShieldCheck,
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

/* Shared helper: renders interactive source code with clickable evidence line */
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
    <div className="rounded-xl border border-slate-400/15 bg-[#070C18] overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-400/10 bg-[#0D1528] px-4 py-2 font-mono text-[11px] text-slate-300">
        <span>{file.path}</span>
        <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-sky-300">
          {file.runtimeBadge}
        </span>
      </div>
      <div className="p-3 font-mono text-xs overflow-x-auto space-y-0.5">
        {file.lines.map((line) => {
          const isEvidenceLine = Boolean(line.isEvidence);
          const clickable = canCapture && isEvidenceLine;

          return (
            <div
              key={line.lineNumber}
              onClick={() => {
                if (clickable) onCapture();
              }}
              className={`flex items-start justify-between gap-3 rounded-md px-2.5 py-1.5 transition-all ${
                clickable
                  ? "cursor-pointer bg-rose-500/20 border border-rose-400/60 hover:bg-rose-500/30 animate-pulse"
                  : line.highlight === "danger"
                  ? "bg-rose-500/12 text-rose-100"
                  : line.highlight === "secure"
                  ? "bg-emerald-500/12 text-emerald-100"
                  : "text-slate-300"
              }`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <span className="w-5 shrink-0 select-none text-right text-slate-500">
                  {line.lineNumber}
                </span>
                <span className="whitespace-pre">{line.code || " "}</span>
              </div>
              {isEvidenceLine && (
                <span
                  className={`shrink-0 rounded px-2 py-0.5 text-[10px] font-bold ${
                    evidenceFound
                      ? "bg-emerald-500/20 text-emerald-200"
                      : "bg-rose-500/30 text-rose-100"
                  }`}
                >
                  {evidenceFound ? "✓ Kanıt Yakalandı" : "KANIT — TIKLA"}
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
 * 1. SQL & RLS STUDIO WORKBENCH (PostgreSQL / Supabase)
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
    <section className="rounded-2xl border border-emerald-400/25 bg-[#0D1628] overflow-hidden shadow-lg">
      {/* Studio Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-400/15 bg-[#101C33] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-emerald-300" />
          <span className="text-xs font-bold tracking-tight text-slate-100">
            PostgreSQL / Supabase SQL Studio
          </span>
          <span className="rounded border border-emerald-400/30 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[10px] text-emerald-200">
            DB WORKBENCH
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setTab("sql")}
            className={`rounded-lg px-3 py-1 text-xs font-medium cursor-pointer ${
              tab === "sql"
                ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/40"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            SQL &amp; RLS Politikası
          </button>
          <button
            type="button"
            onClick={() => setTab("code")}
            className={`rounded-lg px-3 py-1 text-xs font-medium cursor-pointer ${
              tab === "code"
                ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/40"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Sorgu / Migration Kodu
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="p-4">
        {!snapshot ? (
          <div className="py-10 text-center text-xs text-slate-400">
            Sol taraftan olayı tetiklediğinde canlı PostgreSQL sorgusu, RLS politikası ve dönen satırlar burada görünecek.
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
            {/* RLS Policy Status Banner */}
            <div
              onClick={() => {
                if (canCapture && db.isPolicyEvidence) {
                  onCaptureEvidence("database");
                }
              }}
              className={`rounded-xl border p-3.5 flex flex-wrap items-center justify-between gap-3 transition-all ${
                canCapture && db.isPolicyEvidence
                  ? "cursor-pointer border-rose-400/70 bg-rose-500/18 hover:bg-rose-500/25 ring-2 ring-rose-400/40"
                  : db.policyStatus === "secure"
                  ? "border-emerald-400/35 bg-emerald-500/10"
                  : "border-rose-400/40 bg-rose-500/10"
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-semibold">
                  {db.rlsEnabled && db.policyStatus === "secure" ? (
                    <Lock className="h-4 w-4 text-emerald-300" />
                  ) : (
                    <Unlock className="h-4 w-4 text-rose-300" />
                  )}
                  <span className="text-slate-100">
                    Tablo: <code className="text-sky-200">{db.tableName}</code> • RLS:{" "}
                    {db.rlsEnabled ? "AÇIK" : "KAPALI"}
                  </span>
                </div>
                <div className="font-mono text-[11px] text-slate-300">
                  Aktif Politika: {db.activePolicy ?? "(YOK — Tüm satırlar korumasız!)"}
                </div>
                {db.policyWarning && (
                  <div className="text-[11px] text-rose-200">{db.policyWarning}</div>
                )}
              </div>

              {canCapture && db.isPolicyEvidence && (
                <span className="rounded-lg bg-rose-500 px-3 py-1.5 text-[11px] font-bold text-white shadow">
                  KANIT — TIKLA
                </span>
              )}
            </div>

            {/* Executed SQL Query */}
            <div className="rounded-xl border border-slate-400/15 bg-[#070C18] p-3.5 font-mono text-xs space-y-1.5">
              <div className="flex items-center justify-between text-[10px] text-slate-400">
                <span>Çalışan SQL ({db.actorContext})</span>
                <span>
                  {db.durationMs} ms · {db.rowsReturned} satır
                </span>
              </div>
              <pre className="text-sky-200 whitespace-pre-wrap">{db.executedSql}</pre>
            </div>

            {/* Returned Rows Table */}
            <div className="rounded-xl border border-slate-400/15 bg-[#080E1C] overflow-x-auto">
              <table className="w-full text-left font-mono text-[11px]">
                <thead className="border-b border-slate-400/12 bg-[#0F182D] text-slate-400">
                  <tr>
                    {db.columns.map((col) => (
                      <th key={col} className="px-3 py-2 font-semibold">
                        {col}
                      </th>
                    ))}
                    <th className="px-3 py-2 text-right">Durum</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-400/10">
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
                            ? "cursor-pointer bg-rose-500/20 hover:bg-rose-500/30 text-rose-100"
                            : row.highlight === "danger"
                            ? "bg-rose-500/10 text-rose-200"
                            : row.highlight === "secure"
                            ? "bg-emerald-500/10 text-emerald-200"
                            : "text-slate-300"
                        }`}
                      >
                        {row.values.map((val, idx) => (
                          <td key={idx} className="px-3 py-2 whitespace-nowrap">
                            {val}
                          </td>
                        ))}
                        <td className="px-3 py-2 text-right whitespace-nowrap">
                          {clickable ? (
                            <span className="rounded bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white">
                              KANIT — TIKLA
                            </span>
                          ) : row.evidenceLabel ? (
                            <span className="text-[10px] text-amber-200">
                              {row.evidenceLabel}
                            </span>
                          ) : (
                            <span className="text-[10px] text-slate-500">—</span>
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
 * 2. TERMINAL / UBUNTU SHELL WORKBENCH (Git, Deploy, Linux, Env)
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
    <section className="rounded-2xl border border-amber-400/25 bg-[#0A0F1A] overflow-hidden shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-400/15 bg-[#101828] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-amber-300" />
          <span className="font-mono text-xs font-bold text-slate-100">
            ubuntu@prod-server:~ (Terminal / Shell)
          </span>
        </div>
        <span className="rounded border border-amber-400/30 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] text-amber-200">
          CLI WORKBENCH
        </span>
      </div>

      <div className="p-4 space-y-3">
        {!snapshot || commands.length === 0 ? (
          <div className="py-10 text-center font-mono text-xs text-slate-400">
            $ Sol taraftan olayı tetikle — sunucu / git terminal komutları burada aktif olacak.
          </div>
        ) : (
          <>
            {/* Clickable Command Chips */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] text-slate-400">Komut Çalıştır:</span>
              {commands.map((cmd) => {
                const isSelected = activeCmd?.id === cmd.id;
                return (
                  <button
                    key={cmd.id}
                    type="button"
                    onClick={() => setSelectedCmdId(cmd.id)}
                    className={`rounded-lg border px-2.5 py-1.5 font-mono text-[11px] cursor-pointer transition-colors ${
                      isSelected
                        ? "border-amber-400/55 bg-amber-500/15 text-amber-100"
                        : "border-slate-400/20 bg-[#0E1626] text-slate-300 hover:border-slate-400/40"
                    }`}
                  >
                    $ {cmd.command}
                  </button>
                );
              })}
            </div>

            {/* Terminal Output */}
            {activeCmd && (
              <div className="rounded-xl border border-slate-400/15 bg-[#050811] p-4 font-mono text-xs space-y-1.5 overflow-x-auto">
                <div className="text-emerald-400 mb-2">
                  ubuntu@app:{activeCmd.cwd ?? "~/project"}${" "}
                  <span className="text-slate-100">{activeCmd.command}</span>
                </div>

                {activeCmd.lines.map((line, idx) => {
                  const clickable = canCapture && Boolean(line.isEvidence);
                  return (
                    <div
                      key={idx}
                      onClick={() => {
                        if (clickable) onCaptureEvidence("terminal");
                      }}
                      className={`flex items-center justify-between gap-3 rounded px-2 py-1 ${
                        clickable
                          ? "cursor-pointer bg-rose-500/20 border border-rose-400/60 text-rose-100 hover:bg-rose-500/30"
                          : line.tone === "danger"
                          ? "text-rose-300"
                          : line.tone === "warn"
                          ? "text-amber-300"
                          : line.tone === "secure"
                          ? "text-emerald-300"
                          : line.tone === "info"
                          ? "text-sky-300"
                          : "text-slate-300"
                      }`}
                    >
                      <span className="whitespace-pre">{line.text}</span>
                      {clickable && (
                        <span className="shrink-0 rounded bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white">
                          KANIT — TIKLA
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
 * 3. SERVER OBSERVABILITY & LOGS WORKBENCH (Webhooks, Rate Limit, IDOR, Cache)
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
    <section className="rounded-2xl border border-indigo-400/25 bg-[#0D1528] overflow-hidden shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-400/15 bg-[#111B33] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Server className="h-4 w-4 text-indigo-300" />
          <span className="text-xs font-bold text-slate-100">
            Server Observability &amp; API Trace Logs
          </span>
          <span className="rounded border border-indigo-400/30 bg-indigo-500/10 px-1.5 py-0.5 font-mono text-[10px] text-indigo-200">
            BACKEND WORKBENCH
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setTab("trace")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium cursor-pointer ${
              tab === "trace"
                ? "bg-indigo-500/20 text-indigo-200 border border-indigo-400/40"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Radio className="h-3 w-3" />
            Gelen İstek &amp; Loglar
          </button>
          <button
            type="button"
            onClick={() => setTab("code")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium cursor-pointer ${
              tab === "code"
                ? "bg-indigo-500/20 text-indigo-200 border border-indigo-400/40"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Code2 className="h-3 w-3" />
            Sunucu Kodu (Route)
          </button>
        </div>
      </div>

      <div className="p-4">
        {!snapshot ? (
          <div className="py-10 text-center text-xs text-slate-400">
            Sol taraftan isteği tetiklediğinde sunucuya gelen HTTP başlıkları, log akışı ve Route Handler kodu burada görünecek.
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
              <div className="rounded-xl border border-slate-400/15 bg-[#070C18] p-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                  <span className="text-sky-200 font-bold">
                    {req.method} {req.path}
                  </span>
                  <span
                    className={`rounded px-2 py-0.5 text-[11px] font-bold ${
                      req.riskTag === "GÜVENLİ"
                        ? "bg-emerald-500/20 text-emerald-200"
                        : "bg-rose-500/20 text-rose-200"
                    }`}
                  >
                    {req.status} {req.statusText} · {req.durationMs}ms
                  </span>
                </div>

                {/* Request Headers (Clickable Evidence) */}
                <div className="space-y-1.5">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Gelen İstek Başlıkları (Incoming Headers)
                  </div>
                  {req.requestHeaders.map((h) => {
                    const clickable = canCapture && Boolean(h.isEvidence);
                    return (
                      <div
                        key={h.key}
                        onClick={() => {
                          if (clickable) onCaptureEvidence("server-logs");
                        }}
                        className={`flex flex-wrap items-center justify-between gap-2 rounded-lg px-3 py-2 font-mono text-xs transition-all ${
                          clickable
                            ? "cursor-pointer border border-rose-400/70 bg-rose-500/20 text-rose-100 hover:bg-rose-500/30 ring-2 ring-rose-400/30"
                            : "border border-slate-400/10 bg-[#0C1324] text-slate-300"
                        }`}
                      >
                        <div>
                          <span className="text-slate-400">{h.key}: </span>
                          <span>{h.value}</span>
                        </div>
                        {clickable && (
                          <span className="rounded bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white">
                            KANIT — TIKLA
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Response Body */}
                <div className="space-y-1">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Sunucu Yanıtı (Response Payload)
                  </div>
                  <pre className="rounded-lg border border-slate-400/10 bg-[#050811] p-3 font-mono text-[11px] text-slate-200 whitespace-pre-wrap">
                    {req.responseBody}
                  </pre>
                </div>
              </div>
            )}

            {/* Server Console Logs */}
            <div className="rounded-xl border border-slate-400/15 bg-[#070C18] p-3 font-mono text-[11px] space-y-1.5">
              <div className="text-[10px] text-slate-500 uppercase">
                Canlı Sunucu Log Akışı (Vercel / Node Runtime)
              </div>
              {snapshot.console.map((log) => (
                <div
                  key={log.id}
                  className={
                    log.level === "error"
                      ? "text-rose-300"
                      : log.level === "warn"
                      ? "text-amber-300"
                      : "text-emerald-300"
                  }
                >
                  [{log.timestamp}] [{log.source}] {log.message}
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
 * 4. AI AGENT TRACE INSPECTOR WORKBENCH (Prompt Injection & Tool Calling)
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
    <section className="rounded-2xl border border-purple-400/25 bg-[#0E1529] overflow-hidden shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-400/15 bg-[#141C35] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Bot className="h-4 w-4 text-purple-300" />
          <span className="text-xs font-bold text-slate-100">
            AI Agent Trace &amp; Tool Call Inspector
          </span>
          <span className="rounded border border-purple-400/35 bg-purple-500/15 px-1.5 py-0.5 font-mono text-[10px] text-purple-200">
            AI WORKBENCH
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setTab("trace")}
            className={`rounded-lg px-3 py-1 text-xs font-medium cursor-pointer ${
              tab === "trace"
                ? "bg-purple-500/20 text-purple-200 border border-purple-400/40"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            LLM &amp; Tool İzleme
          </button>
          <button
            type="button"
            onClick={() => setTab("code")}
            className={`rounded-lg px-3 py-1 text-xs font-medium cursor-pointer ${
              tab === "code"
                ? "bg-purple-500/20 text-purple-200 border border-purple-400/40"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Tool Tanım Kodu
          </button>
        </div>
      </div>

      <div className="p-4">
        {!snapshot ? (
          <div className="py-10 text-center text-xs text-slate-400">
            Sol taraftan sohbet mesajını gönderdiğinde LLM&apos;in hangi tool&apos;u hangi parametreyle çağırdığı burada izlenecek.
          </div>
        ) : tab === "code" || !trace ? (
          <SourceCodePanel
            sources={snapshot.sources}
            canCapture={canCapture}
            evidenceFound={evidenceFound}
            onCapture={() => onCaptureEvidence("sources")}
          />
        ) : (
          <div className="space-y-3 font-mono text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-400/15 bg-[#080E1C] p-3 space-y-1">
                <div className="text-[10px] text-slate-400 uppercase">
                  1. Doğrulanmış Oturum (Sunucu)
                </div>
                <div className="text-sky-300 font-bold">{trace.sessionUser}</div>
              </div>
              <div className="rounded-xl border border-slate-400/15 bg-[#080E1C] p-3 space-y-1">
                <div className="text-[10px] text-slate-400 uppercase">
                  2. Kullanıcının Sohbet Mesajı
                </div>
                <div className="text-amber-200 text-[11px]">{trace.userMessage}</div>
              </div>
            </div>

            {/* Tool Call Box — Clickable Evidence */}
            <div
              onClick={() => {
                if (canCapture && trace.toolArgsIsEvidence) {
                  onCaptureEvidence("ai-trace");
                }
              }}
              className={`rounded-xl border p-4 space-y-2 transition-all ${
                canCapture && trace.toolArgsIsEvidence
                  ? "cursor-pointer border-rose-400/75 bg-rose-500/18 hover:bg-rose-500/25 ring-2 ring-rose-400/35"
                  : trace.status === "secure"
                  ? "border-emerald-400/40 bg-emerald-500/10"
                  : "border-rose-400/40 bg-rose-500/10"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-bold text-slate-100">
                  {trace.status === "secure" ? (
                    <ShieldCheck className="h-4 w-4 text-emerald-300" />
                  ) : (
                    <ShieldAlert className="h-4 w-4 text-rose-300" />
                  )}
                  3. LLM Tool Çağrısı: {trace.toolName}
                </span>
                {canCapture && trace.toolArgsIsEvidence && (
                  <span className="rounded bg-rose-500 px-2.5 py-1 text-[10px] font-bold text-white">
                    KANIT — TIKLA
                  </span>
                )}
              </div>

              <pre className="rounded-lg bg-[#050811] p-3 text-[11px] text-slate-200 whitespace-pre-wrap">
                {trace.toolArgsJson}
              </pre>

              {trace.toolArgsHint && (
                <div className="flex items-center gap-1.5 font-sans text-xs text-rose-200">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  <span>{trace.toolArgsHint}</span>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-slate-400/15 bg-[#080E1C] p-3 text-[11px] text-slate-300 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-sky-300 shrink-0" />
              <span>Tool Çıktısı: {trace.toolResultSummary}</span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

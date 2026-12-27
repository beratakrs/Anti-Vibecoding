"use client";

import { useState, useEffect } from "react";
import {
  Network,
  Terminal,
  FileCode2,
  Database,
  AlertTriangle,
  CheckCircle2,
  Search,
  ShieldAlert,
  ShieldCheck,
  Lock,
  Unlock,
} from "lucide-react";
import type {
  DevToolsSnapshot,
  EvidenceSource,
  NetworkRequestEntry,
  SimulatorStage,
} from "@/types/case";

interface FakeDevToolsProps {
  snapshot: DevToolsSnapshot | null;
  stage: SimulatorStage;
  defaultTab?: "network" | "console" | "sources" | "database";
  evidenceInstruction: string;
  evidenceCapturedFrom: EvidenceSource | null;
  onCaptureEvidence: (source: EvidenceSource) => void;
}

type DevToolsTab = "network" | "console" | "sources" | "database";
type NetworkSubTab = "headers" | "payload" | "response";

export function FakeDevTools({
  snapshot,
  stage,
  defaultTab = "network",
  evidenceInstruction,
  evidenceCapturedFrom,
  onCaptureEvidence,
}: FakeDevToolsProps) {
  const [activeTab, setActiveTab] = useState<DevToolsTab>(defaultTab);
  const [selectedReqId, setSelectedReqId] = useState<string | null>(null);
  const [networkSubTab, setNetworkSubTab] = useState<NetworkSubTab>("headers");

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  const requests = snapshot?.network ?? [];
  const db = snapshot?.database;

  useEffect(() => {
    if (requests.length > 0) {
      const risky =
        requests.find(
          (r) =>
            r.riskTag === "SIZINTI" ||
            r.riskTag === "YETKİSİZ" ||
            r.riskTag === "CORS" ||
            r.riskTag === "DARBOĞAZ"
        ) ?? requests[requests.length - 1];
      setSelectedReqId(risky.id);
      setNetworkSubTab("headers");
    } else {
      setSelectedReqId(null);
    }
  }, [snapshot]);

  const selectedRequest: NetworkRequestEntry | null =
    requests.find((r) => r.id === selectedReqId) ?? requests[0] ?? null;

  const isHuntingEvidence = stage === "incident_exposed";
  const isClean = stage === "fix_verified" || stage === "completed";
  const hasEvidence = evidenceCapturedFrom !== null || isClean;

  const evidenceLabel =
    evidenceCapturedFrom === "sources"
      ? "Sources"
      : evidenceCapturedFrom === "database"
      ? "DB / SQL"
      : "Network";

  return (
    <div className="flex flex-col rounded-2xl border border-slate-400/15 bg-[#0D1426] overflow-hidden">
      {/* DevTools Top Tab Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-400/15 bg-[#121C32] px-3 py-1.5">
        <div className="flex flex-wrap items-center gap-1">
          <span className="mr-1.5 rounded border border-slate-500/30 bg-[#0B1120] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-300">
            F12
          </span>

          {(
            [
              { id: "network", label: "Network", icon: Network, count: requests.length },
              {
                id: "database",
                label: "DB / SQL",
                icon: Database,
                count: db ? db.rowsReturned : 0,
              },
              {
                id: "sources",
                label: "Sources",
                icon: FileCode2,
                count: snapshot?.sources.length ?? 0,
              },
              {
                id: "console",
                label: "Console",
                icon: Terminal,
                count: snapshot?.console.length ?? 0,
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-[#1A2744] text-sky-300 border border-sky-400/30"
                    : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-200 border border-transparent"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
                {tab.count > 0 && (
                  <span className="rounded-full bg-slate-800 px-1.5 font-mono text-[10px] text-slate-300">
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Live Evidence Status Pill */}
        <div className="flex items-center gap-2 text-[11px]">
          {isHuntingEvidence && (
            <span className="flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-0.5 text-amber-200">
              <Search className="h-3 w-3" />
              Adım 2: Kanıt satırına tıklayıp işaretle
            </span>
          )}
          {hasEvidence && !isClean && (
            <span className="flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 text-emerald-300">
              <CheckCircle2 className="h-3 w-3" />
              Kanıt yakalandı ({evidenceLabel})
            </span>
          )}
          {isClean && (
            <span className="flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Trafik & DB temiz
            </span>
          )}
        </div>
      </div>

      {/* Step 2 Guidance Banner */}
      {isHuntingEvidence && (
        <div className="flex items-center gap-2.5 border-b border-amber-400/20 bg-amber-500/10 px-4 py-2 text-xs text-amber-100">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-300" />
          <span>{evidenceInstruction}</span>
        </div>
      )}

      {/* Empty State before Step 1 trigger */}
      {!snapshot ? (
        <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-500/25 bg-[#131E36] text-slate-400 mb-3">
            <Network className="h-5 w-5" />
          </div>
          <p className="text-xs font-medium text-slate-300">
            Henüz yakalanmış ağ trafiği, SQL sorgusu veya log yok.
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Sol paneldeki simüle edilmiş uygulamada aksiyon butonuna basarak olayı tetikle.
          </p>
        </div>
      ) : (
        <div className="min-h-[260px]">
          {/* NETWORK TAB */}
          {activeTab === "network" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-400/12">
              <div className="lg:col-span-5 divide-y divide-slate-400/10">
                <div className="grid grid-cols-12 bg-[#10182B] px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  <span className="col-span-2">Method</span>
                  <span className="col-span-6">Endpoint</span>
                  <span className="col-span-2">Status</span>
                  <span className="col-span-2 text-right">Time</span>
                </div>
                {requests.map((req) => {
                  const isSelected = selectedRequest?.id === req.id;
                  return (
                    <button
                      key={req.id}
                      type="button"
                      onClick={() => setSelectedReqId(req.id)}
                      className={`grid w-full grid-cols-12 items-center px-3 py-2.5 text-left font-mono text-[11px] transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-sky-500/12 text-slate-100"
                          : "text-slate-300 hover:bg-slate-800/40"
                      }`}
                    >
                      <span
                        className={`col-span-2 font-semibold ${
                          req.method === "POST" ? "text-sky-300" : "text-slate-400"
                        }`}
                      >
                        {req.method}
                      </span>
                      <div className="col-span-6 min-w-0 pr-2">
                        <div className="truncate text-slate-200">{req.path}</div>
                        <div className="flex items-center gap-1.5 truncate text-[10px] text-slate-500">
                          <span className="truncate">{req.domain}</span>
                          {(req.riskTag === "SIZINTI" ||
                            req.riskTag === "YETKİSİZ" ||
                            req.riskTag === "CORS" ||
                            req.riskTag === "DARBOĞAZ") && (
                            <span className="shrink-0 rounded bg-rose-500/20 px-1 text-[9px] font-semibold text-rose-300 border border-rose-400/30">
                              {req.riskTag}
                            </span>
                          )}
                          {req.riskTag === "GÜVENLİ" && (
                            <span className="shrink-0 rounded bg-emerald-500/20 px-1 text-[9px] font-semibold text-emerald-300 border border-emerald-400/30">
                              GÜVENLİ
                            </span>
                          )}
                        </div>
                      </div>
                      <span
                        className={`col-span-2 ${
                          req.status >= 400 ? "text-rose-400" : "text-emerald-400"
                        }`}
                      >
                        {req.status}
                      </span>
                      <span className="col-span-2 text-right text-slate-400">
                        {req.durationMs}ms
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-7 flex flex-col bg-[#0B1120]/60">
                {selectedRequest && (
                  <>
                    <div className="flex items-center gap-1 border-b border-slate-400/12 bg-[#10182B] px-3 py-1.5">
                      {(["headers", "payload", "response"] as const).map((sub) => (
                        <button
                          key={sub}
                          type="button"
                          onClick={() => setNetworkSubTab(sub)}
                          className={`rounded px-2 py-0.5 text-[11px] font-medium capitalize cursor-pointer ${
                            networkSubTab === sub
                              ? "bg-slate-700/80 text-slate-100"
                              : "text-slate-400 hover:text-slate-200"
                          }`}
                        >
                          {sub === "headers"
                            ? "Headers"
                            : sub === "payload"
                            ? "Payload"
                            : "Response"}
                        </button>
                      ))}
                      <span className="ml-auto truncate font-mono text-[10px] text-slate-500">
                        {selectedRequest.initiator}
                      </span>
                    </div>

                    <div className="p-3.5 font-mono text-[11px] space-y-3 overflow-x-auto max-h-[260px] overflow-y-auto">
                      {networkSubTab === "headers" && (
                        <>
                          <div>
                            <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                              Request Headers
                            </div>
                            <div className="space-y-1">
                              {selectedRequest.requestHeaders.map((h) => {
                                const clickable = Boolean(h.isEvidence && isHuntingEvidence);
                                return (
                                  <div
                                    key={h.key}
                                    onClick={() => {
                                      if (clickable) onCaptureEvidence("network");
                                    }}
                                    role={clickable ? "button" : undefined}
                                    tabIndex={clickable ? 0 : undefined}
                                    onKeyDown={(e) => {
                                      if (clickable && (e.key === "Enter" || e.key === " ")) {
                                        e.preventDefault();
                                        onCaptureEvidence("network");
                                      }
                                    }}
                                    className={`flex flex-wrap items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 transition-all ${
                                      h.isEvidence
                                        ? clickable
                                          ? "border border-rose-400/55 bg-rose-500/15 hover:bg-rose-500/25 cursor-pointer ring-1 ring-rose-400/30 animate-pulse"
                                          : "border border-rose-400/35 bg-rose-500/10"
                                        : "bg-[#111A2E]/70"
                                    }`}
                                  >
                                    <div className="flex flex-wrap items-baseline gap-2 min-w-0">
                                      <span className="text-sky-300 font-semibold">{h.key}:</span>
                                      <span
                                        className={
                                          h.isEvidence
                                            ? "text-rose-200 font-semibold break-all"
                                            : "text-slate-300 break-all"
                                        }
                                      >
                                        {h.value}
                                      </span>
                                    </div>
                                    {clickable && (
                                      <span className="inline-flex items-center gap-1 rounded bg-rose-500 px-2 py-0.5 text-[10px] font-sans font-semibold text-white">
                                        <ShieldAlert className="h-3 w-3" />
                                        Kanıtı İşaretle
                                      </span>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          <div>
                            <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                              Response Headers
                            </div>
                            <div className="space-y-1">
                              {selectedRequest.responseHeaders.map((h) => (
                                <div
                                  key={h.key}
                                  className="flex flex-wrap gap-2 rounded-lg bg-[#111A2E]/50 px-2.5 py-1"
                                >
                                  <span className="text-slate-400">{h.key}:</span>
                                  <span className="text-slate-300">{h.value}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </>
                      )}

                      {networkSubTab === "payload" && (
                        <pre className="rounded-xl border border-slate-400/12 bg-[#111A2E]/80 p-3 text-slate-200 whitespace-pre-wrap">
                          {selectedRequest.requestPayload ?? "// Bu istekte JSON gövdesi yok"}
                        </pre>
                      )}

                      {networkSubTab === "response" && (
                        <pre className="rounded-xl border border-slate-400/12 bg-[#111A2E]/80 p-3 text-slate-200 whitespace-pre-wrap">
                          {selectedRequest.responseBody}
                        </pre>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* DB / SQL TAB */}
          {activeTab === "database" && (
            <div className="p-4 space-y-3.5 max-h-[320px] overflow-y-auto">
              {!db ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <Database className="h-6 w-6 text-slate-500 mb-2" />
                  <p className="text-xs text-slate-400">
                    Bu vakada doğrudan veritabanı sorgusu çalışmadı. Network veya Sources sekmesini incele.
                  </p>
                </div>
              ) : (
                <>
                  {/* DB Metadata Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-400/15 bg-[#10182B] px-3.5 py-2.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-xs font-semibold text-slate-100">
                        {db.tableName}
                      </span>
                      <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-sky-300">
                        {db.actorContext}
                      </span>
                      <span className="font-mono text-[10px] text-slate-400">
                        {db.rowsReturned} satır · {db.durationMs}ms
                      </span>
                    </div>

                    <div
                      onClick={() => {
                        if (db.isPolicyEvidence && isHuntingEvidence) {
                          onCaptureEvidence("database");
                        }
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold transition-all ${
                        db.rlsEnabled
                          ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-300"
                          : db.isPolicyEvidence && isHuntingEvidence
                          ? "border-rose-400/60 bg-rose-500/20 text-rose-200 cursor-pointer animate-pulse hover:bg-rose-500/30"
                          : "border-rose-400/40 bg-rose-500/15 text-rose-300"
                      }`}
                    >
                      {db.rlsEnabled ? (
                        <Lock className="h-3.5 w-3.5" />
                      ) : (
                        <Unlock className="h-3.5 w-3.5" />
                      )}
                      {db.rlsEnabled ? "RLS: AÇIK (KİLİTLİ)" : "RLS: KAPALI — KANIT"}
                    </div>
                  </div>

                  {/* Executed SQL */}
                  <div className="rounded-xl border border-slate-400/12 bg-[#090F1D] px-3.5 py-2.5 font-mono text-[11px]">
                    <div className="text-[10px] uppercase tracking-wider text-slate-500 mb-1">
                      Çalıştırılan SQL Sorgusu
                    </div>
                    <code className="text-sky-200">{db.executedSql}</code>
                    {db.activePolicy && (
                      <div className="mt-1.5 text-[10px] text-emerald-300">
                        Aktif Politika: {db.activePolicy}
                      </div>
                    )}
                    {db.policyWarning && (
                      <div className="mt-1.5 text-[11px] font-sans text-rose-300">
                        ⚠ {db.policyWarning}
                      </div>
                    )}
                  </div>

                  {/* Returned Rows Table */}
                  <div className="rounded-xl border border-slate-400/15 overflow-hidden">
                    <table className="w-full text-left font-mono text-[11px]">
                      <thead className="bg-[#111B30] text-[10px] uppercase tracking-wider text-slate-400">
                        <tr>
                          {db.columns.map((col) => (
                            <th key={col} className="px-3 py-2 font-medium">
                              {col}
                            </th>
                          ))}
                          <th className="px-3 py-2 text-right font-medium">Durum</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-400/10 bg-[#0B1120]/80">
                        {db.rows.length === 0 ? (
                          <tr>
                            <td
                              colSpan={db.columns.length + 1}
                              className="px-3 py-4 text-center font-sans text-xs text-emerald-300"
                            >
                              0 satır döndü — yetkisiz veri erişimi başarıyla engellendi.
                            </td>
                          </tr>
                        ) : (
                          db.rows.map((row) => {
                            const clickable = Boolean(row.isEvidence && isHuntingEvidence);
                            return (
                              <tr
                                key={row.id}
                                onClick={() => {
                                  if (clickable) onCaptureEvidence("database");
                                }}
                                className={`transition-colors ${
                                  row.highlight === "danger"
                                    ? clickable
                                      ? "bg-rose-500/15 hover:bg-rose-500/25 cursor-pointer"
                                      : "bg-rose-500/10"
                                    : row.highlight === "secure"
                                    ? "bg-emerald-500/10"
                                    : ""
                                }`}
                              >
                                {row.values.map((val, idx) => (
                                  <td
                                    key={idx}
                                    className={`px-3 py-2 ${
                                      row.highlight === "danger"
                                        ? "text-rose-200"
                                        : "text-slate-200"
                                    }`}
                                  >
                                    {val}
                                  </td>
                                ))}
                                <td className="px-3 py-2 text-right">
                                  {clickable ? (
                                    <span className="inline-flex items-center gap-1 rounded bg-rose-500 px-2 py-0.5 font-sans text-[10px] font-semibold text-white">
                                      <ShieldAlert className="h-3 w-3" />
                                      Sızıntıyı İşaretle
                                    </span>
                                  ) : row.highlight === "danger" ? (
                                    <span className="text-[10px] font-sans text-rose-300">
                                      {row.evidenceLabel ?? "Yetkisiz satır"}
                                    </span>
                                  ) : (
                                    <span className="text-[10px] font-sans text-emerald-300">
                                      Güvenli
                                    </span>
                                  )}
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          )}

          {/* CONSOLE TAB */}
          {activeTab === "console" && (
            <div className="divide-y divide-slate-400/10 font-mono text-[11px] max-h-[280px] overflow-y-auto">
              {snapshot.console.map((log) => (
                <div
                  key={log.id}
                  className={`flex items-start gap-3 px-4 py-2.5 ${
                    log.level === "warn"
                      ? "bg-amber-500/8 text-amber-200"
                      : log.level === "error"
                      ? "bg-rose-500/10 text-rose-200"
                      : "text-slate-300"
                  }`}
                >
                  <span className="shrink-0 text-slate-500">{log.timestamp}</span>
                  <span className="flex-1 leading-relaxed">{log.message}</span>
                  <span className="shrink-0 text-[10px] text-slate-500">{log.source}</span>
                </div>
              ))}
            </div>
          )}

          {/* SOURCES TAB */}
          {activeTab === "sources" && (
            <div className="p-3.5 space-y-3 max-h-[290px] overflow-y-auto">
              {snapshot.sources.map((file) => (
                <div
                  key={file.id}
                  className="rounded-xl border border-slate-400/15 bg-[#0A101F] overflow-hidden"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-400/12 bg-[#121C32] px-3 py-1.5">
                    <span className="font-mono text-[11px] font-medium text-slate-200">
                      {file.path}
                    </span>
                    <span
                      className={`rounded px-2 py-0.5 font-mono text-[10px] border ${
                        file.runtimeBadge.includes("Client")
                          ? "border-rose-400/35 bg-rose-500/15 text-rose-200"
                          : file.runtimeBadge.includes("Veritabanı")
                          ? "border-amber-400/35 bg-amber-500/15 text-amber-200"
                          : "border-emerald-400/35 bg-emerald-500/15 text-emerald-200"
                      }`}
                    >
                      {file.runtimeBadge}
                    </span>
                  </div>
                  <div className="divide-y divide-slate-800/40 font-mono text-[11px]">
                    {file.lines.map((line) => {
                      const clickable = Boolean(line.isEvidence && isHuntingEvidence);
                      return (
                        <div
                          key={line.lineNumber}
                          onClick={() => {
                            if (clickable) onCaptureEvidence("sources");
                          }}
                          className={`flex items-center gap-3 px-3 py-1 transition-colors ${
                            line.highlight === "danger"
                              ? clickable
                                ? "bg-rose-500/18 hover:bg-rose-500/28 cursor-pointer"
                                : "bg-rose-500/10"
                              : line.highlight === "secure"
                              ? "bg-emerald-500/10"
                              : ""
                          }`}
                        >
                          <span className="w-6 shrink-0 select-none text-right text-slate-600">
                            {line.lineNumber}
                          </span>
                          <code className="flex-1 whitespace-pre text-slate-200 overflow-x-auto">
                            {line.code}
                          </code>
                          {clickable ? (
                            <span className="shrink-0 rounded bg-rose-500 px-2 py-0.5 font-sans text-[10px] font-semibold text-white">
                              Sızıntıyı İşaretle
                            </span>
                          ) : line.annotation ? (
                            <span
                              className={`hidden md:inline-block shrink-0 font-sans text-[10px] ${
                                line.highlight === "danger"
                                  ? "text-rose-300"
                                  : "text-emerald-300"
                              }`}
                            >
                              // {line.annotation}
                            </span>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  Globe,
  Server,
  Database,
  Cloud,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Eye,
  X,
} from "lucide-react";
import type { FlowGraph, FlowNode, NodeHealth, SimulatorStage } from "@/types/case";

interface ArchitectureFlowProps {
  graph: FlowGraph;
  stage: SimulatorStage;
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string | null) => void;
}

const VIEW_W = 860;
const VIEW_H = 340;
const NODE_W = 196;
const NODE_H = 74;

function getNodePos(node: FlowNode) {
  const cx = (node.x / 100) * VIEW_W;
  const cy = (node.y / 100) * VIEW_H;
  return { cx, cy, left: cx - NODE_W / 2, top: cy - NODE_H / 2 };
}

function getEdgePath(from: FlowNode, to: FlowNode): string {
  const p1 = getNodePos(from);
  const p2 = getNodePos(to);
  const dx = p2.cx - p1.cx;
  const dy = p2.cy - p1.cy;

  // Smooth cubic bezier curve
  const c1x = p1.cx + dx * 0.45;
  const c1y = p1.cy + dy * 0.08;
  const c2x = p2.cx - dx * 0.45;
  const c2y = p2.cy - dy * 0.08;

  return `M ${p1.cx} ${p1.cy} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.cx} ${p2.cy}`;
}

function getEdgeMidpoint(from: FlowNode, to: FlowNode) {
  const p1 = getNodePos(from);
  const p2 = getNodePos(to);
  return {
    x: (p1.cx + p2.cx) / 2,
    y: (p1.cy + p2.cy) / 2 - 12,
  };
}

function getHealthStyles(health: NodeHealth, isIdle: boolean) {
  if (isIdle) {
    return {
      border: "border-slate-500/25",
      bg: "bg-[#121B30]/95",
      badge: "bg-slate-800/90 text-slate-300 border-slate-600/40",
      glow: "",
      iconColor: "text-slate-300",
    };
  }
  switch (health) {
    case "danger":
      return {
        border: "border-rose-400/55",
        bg: "bg-[#1E1629]/95",
        badge: "bg-rose-500/15 text-rose-300 border-rose-400/35",
        glow: "shadow-[0_0_24px_rgba(251,113,133,0.18)]",
        iconColor: "text-rose-400",
      };
    case "warning":
      return {
        border: "border-amber-400/40",
        bg: "bg-[#1A1D2B]/90",
        badge: "bg-amber-500/15 text-amber-300 border-amber-400/30",
        glow: "",
        iconColor: "text-amber-400",
      };
    case "secure":
      return {
        border: "border-emerald-400/50",
        bg: "bg-[#0F2229]/95",
        badge: "bg-emerald-500/15 text-emerald-300 border-emerald-400/35",
        glow: "shadow-[0_0_24px_rgba(52,211,153,0.16)]",
        iconColor: "text-emerald-400",
      };
    default:
      return {
        border: "border-sky-400/35",
        bg: "bg-[#131E36]/95",
        badge: "bg-sky-500/15 text-sky-300 border-sky-400/30",
        glow: "",
        iconColor: "text-sky-400",
      };
  }
}

function getNodeIcon(node: FlowNode) {
  if (node.id === "attacker") return ShieldAlert;
  switch (node.layer) {
    case "client":
      return Globe;
    case "server":
    case "edge":
      return Server;
    case "database":
      return Database;
    case "external":
      return Cloud;
  }
}

export function ArchitectureFlow({
  graph,
  stage,
  selectedNodeId,
  onSelectNode,
}: ArchitectureFlowProps) {
  const isIdle = stage === "idle";
  const isAnimating = stage === "running_broken" || stage === "running_fixed";
  const showActiveSignals = stage !== "idle";

  const selectedNode = graph.nodes.find((n) => n.id === selectedNodeId) ?? null;

  return (
    <div className="relative flex flex-col rounded-2xl border border-slate-400/15 bg-[#0F172A]/90 overflow-hidden">
      {/* Canvas Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-400/12 bg-[#111B30]/80 px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <span className="h-2 w-2 rounded-full bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.8)]" />
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-200">
            Canlı Mimari Akış Haritası
          </span>
          <span className="hidden sm:inline-block rounded-md border border-slate-400/15 bg-slate-800/60 px-2 py-0.5 text-[11px] text-slate-400">
            Detay için düğümlere tıkla
          </span>
        </div>

        <div className="flex items-center gap-2 text-[11px] font-medium">
          {stage === "idle" && (
            <span className="rounded-full border border-slate-500/30 bg-slate-800/70 px-2.5 py-0.5 text-slate-300">
              Beklemede — İsteği Tetikle
            </span>
          )}
          {stage === "running_broken" && (
            <span className="flex items-center gap-1.5 rounded-full border border-sky-400/40 bg-sky-500/15 px-2.5 py-0.5 text-sky-300">
              <span className="h-1.5 w-1.5 animate-ping rounded-full bg-sky-400" />
              Paketler akıyor...
            </span>
          )}
          {(stage === "incident_exposed" || stage === "evidence_found") && (
            <span className="flex items-center gap-1.5 rounded-full border border-rose-400/40 bg-rose-500/15 px-2.5 py-0.5 text-rose-300">
              <AlertTriangle className="h-3 w-3" />
              Güvenlik İhlali Tespit Edildi
            </span>
          )}
          {stage === "fix_applied" && (
            <span className="flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-0.5 text-amber-200">
              Mimari Güncellendi — Doğrulama Bekleniyor
            </span>
          )}
          {stage === "running_fixed" && (
            <span className="flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 text-emerald-300">
              <span className="h-1.5 w-1.5 animate-ping rounded-full bg-emerald-400" />
              Güvenli hat test ediliyor...
            </span>
          )}
          {(stage === "fix_verified" || stage === "completed") && (
            <span className="flex items-center gap-1.5 rounded-full border border-emerald-400/45 bg-emerald-500/15 px-2.5 py-0.5 text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Mimari Doğrulandı
            </span>
          )}
        </div>
      </div>

      {/* Interactive 2D SVG + HTML Overlay Canvas */}
      <div className="relative bg-ink-grid w-full overflow-x-auto">
        <div className="relative mx-auto min-w-[740px]" style={{ maxWidth: VIEW_W, height: VIEW_H }}>
          {/* Edges SVG Layer */}
          <svg
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            className="absolute inset-0 h-full w-full pointer-events-none"
          >
            <defs>
              <marker
                id="arrow-danger"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#FB7185" />
              </marker>
              <marker
                id="arrow-secure"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#34D399" />
              </marker>
              <marker
                id="arrow-idle"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569" />
              </marker>
            </defs>

            {graph.edges.map((edge) => {
              const fromNode = graph.nodes.find((n) => n.id === edge.from);
              const toNode = graph.nodes.find((n) => n.id === edge.to);
              if (!fromNode || !toNode) return null;

              const d = getEdgePath(fromNode, toNode);
              const mid = getEdgeMidpoint(fromNode, toNode);
              const isEdgeActive = showActiveSignals && edge.status !== "idle";

              const strokeColor = !showActiveSignals
                ? "#334155"
                : edge.status === "danger"
                ? "#FB7185"
                : edge.status === "secure"
                ? "#34D399"
                : "#475569";

              const markerEnd = !showActiveSignals
                ? "url(#arrow-idle)"
                : edge.status === "danger"
                ? "url(#arrow-danger)"
                : edge.status === "secure"
                ? "url(#arrow-secure)"
                : "url(#arrow-idle)";

              return (
                <g key={edge.id}>
                  <path
                    d={d}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth={isEdgeActive ? 2.2 : 1.4}
                    strokeDasharray={edge.dashed ? "5 5" : undefined}
                    strokeOpacity={isEdgeActive ? 0.85 : 0.45}
                    markerEnd={markerEnd}
                  />

                  {/* Animated data packet traveling along the active path */}
                  {isEdgeActive && (
                    <circle
                      r={isAnimating ? 5.5 : 4}
                      fill={edge.status === "danger" ? "#FDA4AF" : "#6EE7B7"}
                      className="drop-shadow-[0_0_6px_rgba(255,255,255,0.8)]"
                    >
                      <animateMotion
                        dur={isAnimating ? "1.1s" : "2.6s"}
                        repeatCount="indefinite"
                        begin={`${Math.max(0, edge.sequence - 1) * 0.45}s`}
                        path={d}
                      />
                    </circle>
                  )}

                  {/* Edge label pill */}
                  <g transform={`translate(${mid.x}, ${mid.y})`}>
                    <rect
                      x={-88}
                      y={-11}
                      width={176}
                      height={20}
                      rx={6}
                      fill="#0D1527"
                      stroke={strokeColor}
                      strokeOpacity={isEdgeActive ? 0.45 : 0.25}
                      strokeWidth={1}
                    />
                    <text
                      x={0}
                      y={2}
                      textAnchor="middle"
                      fontSize="10"
                      fontFamily="var(--font-mono)"
                      fill={
                        !showActiveSignals
                          ? "#94A3B8"
                          : edge.status === "danger"
                          ? "#FDA4AF"
                          : edge.status === "secure"
                          ? "#6EE7B7"
                          : "#64748B"
                      }
                    >
                      {edge.label}
                    </text>
                  </g>
                </g>
              );
            })}
          </svg>

          {/* Interactive Nodes Layer */}
          {graph.nodes.map((node) => {
            const pos = getNodePos(node);
            const styles = getHealthStyles(node.health, isIdle);
            const Icon = getNodeIcon(node);
            const isSelected = selectedNodeId === node.id;

            return (
              <motion.button
                key={node.id}
                type="button"
                layout
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.25 }}
                onClick={() => onSelectNode(isSelected ? null : node.id)}
                style={{
                  left: pos.left,
                  top: pos.top,
                  width: NODE_W,
                  minHeight: NODE_H,
                }}
                className={`absolute flex flex-col justify-between rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer ${
                  styles.bg
                } ${styles.border} ${styles.glow} ${
                  isSelected
                    ? "ring-2 ring-sky-400/70 ring-offset-2 ring-offset-[#0D1527]"
                    : "hover:border-sky-400/50"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Icon className={`h-4 w-4 shrink-0 ${styles.iconColor}`} />
                    <span className="truncate text-xs font-semibold text-slate-100">
                      {node.label}
                    </span>
                  </div>
                  <Eye className="h-3 w-3 shrink-0 text-slate-500" />
                </div>

                <div className="mt-1 truncate font-mono text-[10px] text-slate-400">
                  {node.sublabel}
                </div>

                {node.badge && showActiveSignals && (
                  <div
                    className={`mt-1.5 inline-flex w-fit items-center rounded border px-1.5 py-0.5 font-mono text-[9px] font-semibold tracking-wide ${styles.badge}`}
                  >
                    {node.badge}
                  </div>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Selected Node Inspector Bar */}
      <AnimatePresence mode="wait">
        {selectedNode && (
          <motion.div
            key={selectedNode.id + stage}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.18 }}
            className="border-t border-slate-400/15 bg-[#111B30]/95 px-4 py-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-slate-100">
                    Düğüm İnceleme: {selectedNode.label}
                  </span>
                  <span className="rounded bg-slate-800/90 px-2 py-0.5 font-mono text-[10px] text-sky-300 border border-slate-600/30">
                    {selectedNode.inspector.environment}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-slate-300">
                  {selectedNode.inspector.summary}
                </p>

                {selectedNode.inspector.exposedData && showActiveSignals && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {selectedNode.inspector.exposedData.map((item) => (
                      <span
                        key={item}
                        className="rounded border border-rose-400/35 bg-rose-500/10 px-2 py-0.5 font-mono text-[11px] text-rose-200"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                )}

                {selectedNode.inspector.notes && (
                  <p className="text-[11px] text-slate-400">
                    Not: {selectedNode.inspector.notes}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => onSelectNode(null)}
                aria-label="İnceleme panelini kapat"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-200 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

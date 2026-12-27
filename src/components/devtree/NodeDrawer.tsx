"use client";

import { memo, useEffect } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpLeft,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Compass,
  Layers,
  TerminalSquare,
  Trophy,
  X,
} from "lucide-react";
import {
  CATEGORY_META,
  DEV_TREE_NODE_MAP,
  getChildrenOfNode,
  type DevTreeNode,
  type DevTreeStatus,
} from "@/data/devTreeData";
import { getLinkedCasesForNode } from "@/data/devTreeCaseLinks";
import { getLessonsForDevTreeNode, LESSON_DEPTHS } from "@/data/lessons";
import type { CaseSlug } from "@/types/case";
import { NodeIcon } from "@/components/devtree/NodeIcon";

const STATUS_DISPLAY: Record<
  DevTreeStatus,
  { label: string; dotColor: string; badgeClass: string }
> = {
  mastered: {
    label: "Hakimim",
    dotColor: "#10B981",
    badgeClass:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  },
  learning: {
    label: "Öğreniyorum",
    dotColor: "#F59E0B",
    badgeClass:
      "border-amber-500/30 bg-amber-500/10 text-amber-300",
  },
  planned: {
    label: "Planlandı",
    dotColor: "#64748B",
    badgeClass:
      "border-slate-500/30 bg-slate-500/10 text-slate-300",
  },
};

const LEVEL_LABEL: Record<DevTreeNode["level"], string> = {
  0: "Kök",
  1: "Ana Dal",
  2: "Kategori",
  3: "Kavram",
};

interface NodeDrawerProps {
  node: DevTreeNode | null;
  statusOverrides: Record<string, DevTreeStatus>;
  completedSlugs: CaseSlug[];
  completedLessonSlugs?: string[];
  onClose: () => void;
  onNavigateToNode: (nodeId: string) => void;
}

function NodeDrawerComponent({
  node,
  statusOverrides,
  completedSlugs,
  completedLessonSlugs = [],
  onClose,
  onNavigateToNode,
}: NodeDrawerProps) {
  const isOpen = node !== null;

  // Close drawer on Escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const parentNode =
    node && node.parentId ? DEV_TREE_NODE_MAP[node.parentId] ?? null : null;
  const childNodes = node ? getChildrenOfNode(node.id) : [];
  const catMeta = node ? CATEGORY_META[node.category] : null;
  const effectiveStatus: DevTreeStatus | null = node
    ? statusOverrides[node.id] ?? node.status
    : null;
  const statusInfo = effectiveStatus ? STATUS_DISPLAY[effectiveStatus] : null;
  const linkedCases = node ? getLinkedCasesForNode(node.id) : [];
  const linkedLessons = node ? getLessonsForDevTreeNode(node.id) : [];

  return (
    <aside
      aria-label="Kavram detay paneli"
      aria-hidden={!isOpen}
      className={`absolute inset-y-0 right-0 z-40 flex w-[calc(100vw-0.75rem)] max-w-[420px] flex-col overflow-hidden border-l border-white/10 bg-[#0A0F1D]/92 shadow-2xl shadow-black/75 backdrop-blur-xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:bottom-4 sm:right-4 sm:top-[116px] sm:w-full sm:rounded-2xl sm:border lg:top-[76px] ${
        isOpen
          ? "translate-x-0"
          : "pointer-events-none translate-x-[calc(100%+2rem)]"
      }`}
    >
      {node && catMeta && statusInfo && (
        <>
          {/* Subtle top category accent hairline */}
          <div
            aria-hidden="true"
            className="h-[2px] w-full shrink-0 opacity-85"
            style={{
              background: `linear-gradient(90deg, ${catMeta.accent} 0%, transparent 100%)`,
            }}
          />

          {/* Header */}
          <div className="flex shrink-0 items-start justify-between gap-3 border-b border-white/10 px-5 py-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium"
                  style={{
                    backgroundColor: catMeta.badgeBg,
                    borderColor: catMeta.border,
                    color: catMeta.accent,
                  }}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: catMeta.accent }}
                  />
                  {catMeta.label}
                </span>

                <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-slate-400">
                  {LEVEL_LABEL[node.level]}
                </span>
              </div>

              <div className="mt-3 flex items-center gap-3">
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border"
                  style={{
                    backgroundColor: catMeta.badgeBg,
                    borderColor: catMeta.border,
                    color: catMeta.accent,
                  }}
                >
                  <NodeIcon
                    nodeId={node.id}
                    category={node.category}
                    className="h-5 w-5"
                  />
                </span>
                <h2 className="text-lg font-semibold leading-snug tracking-tight text-slate-50">
                  {node.title}
                </h2>
              </div>

              <div className="mt-2.5 flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusInfo.badgeClass}`}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: statusInfo.dotColor }}
                  />
                  {statusInfo.label}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              title="Paneli Kapat (ESC)"
              aria-label="Detay panelini kapat"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-400 transition hover:border-white/20 hover:bg-white/[0.09] hover:text-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
            {/* 1. Bu Nedir? */}
            <section>
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <BookOpen className="h-3.5 w-3.5 text-sky-400" />
                <h3>Bu Nedir?</h3>
              </div>
              <p className="text-[13.5px] leading-relaxed text-slate-200/95">
                {node.summary}
              </p>
            </section>

            {/* 2. Vibecoding Uyarısı */}
            <section className="rounded-xl border border-amber-400/30 bg-amber-500/[0.07] p-4 shadow-inner shadow-amber-500/5">
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
                <h3>Vibecoding Uyarısı</h3>
              </div>
              <p className="text-[13px] leading-relaxed text-amber-100/90">
                {node.vibecodingWarning}
              </p>
            </section>

            {/* 2.4. Bağlı Görsel Eğitimler (3 Dakikada Öğren) */}
            {linkedLessons.length > 0 && (
              <section className="rounded-xl border border-emerald-400/35 bg-emerald-500/[0.07] p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                    <BookOpen className="h-4 w-4 shrink-0" />
                    <h3>Görsel Eğitim ({linkedLessons.length})</h3>
                  </div>
                  <span className="text-[10px] text-emerald-200/80">
                    Önce 3 dk&apos;da öğren
                  </span>
                </div>

                <div className="space-y-2">
                  {linkedLessons.map((lesson) => {
                    const isDone = completedLessonSlugs.includes(lesson.slug);
                    const depthMeta = LESSON_DEPTHS[lesson.depth];
                    return (
                      <Link
                        key={lesson.slug}
                        href={`/learn/${lesson.slug}`}
                        className={`group flex flex-col gap-1.5 rounded-xl border p-3 transition-all ${
                          isDone
                            ? "border-emerald-400/45 bg-emerald-500/12 hover:bg-emerald-500/18"
                            : "border-white/12 bg-[#0B1222]/90 hover:border-emerald-400/50 hover:bg-[#102030]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] font-semibold text-emerald-300">
                            {depthMeta.label} · {lesson.code} · ~{lesson.durationMinutes} dk
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-[10px] font-semibold text-amber-200">
                              +{lesson.xpReward} XP
                            </span>
                            {isDone && (
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                            )}
                          </div>
                        </div>
                        <div className="text-xs font-semibold text-slate-100 group-hover:text-emerald-200">
                          {lesson.title}
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-emerald-300 pt-0.5">
                          <span>{isDone ? "Tamamlandı — Tekrar İncele" : "Görsel Dersi Başlat"}</span>
                          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </section>
            )}

            {/* 2.5. Bağlı Canlı Arenalar (Anti-Vibecoding Köprüsü) */}
            {linkedCases.length > 0 && (
              <section className="rounded-xl border border-sky-400/35 bg-sky-500/[0.08] p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-300">
                    <TerminalSquare className="h-4 w-4 shrink-0" />
                    <h3>Arenada Pratik Yap ({linkedCases.length})</h3>
                  </div>
                  <span className="text-[10px] text-sky-200/80">
                    Çözünce Hakimim olur
                  </span>
                </div>

                <div className="space-y-2">
                  {linkedCases.map((c) => {
                    const isSolved = completedSlugs.includes(c.slug);
                    return (
                      <Link
                        key={c.slug}
                        href={`/cases/${c.slug}`}
                        className={`group flex flex-col gap-1.5 rounded-xl border p-3 transition-all ${
                          isSolved
                            ? "border-emerald-400/35 bg-emerald-500/10 hover:bg-emerald-500/15"
                            : "border-white/12 bg-[#0B1222]/90 hover:border-sky-400/50 hover:bg-[#111B33]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] font-semibold text-sky-300">
                            {c.code} · {c.difficulty}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className="inline-flex items-center gap-0.5 font-mono text-[10px] font-semibold text-amber-200">
                              <Trophy className="h-3 w-3 text-amber-300" />+{c.xpReward} XP
                            </span>
                            {isSolved && (
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                            )}
                          </div>
                        </div>
                        <div className="text-xs font-semibold text-slate-100 group-hover:text-sky-200">
                          {c.title}
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-sky-300 pt-0.5">
                          <span>{isSolved ? "Çözüldü — Tekrar İncele" : "Canlı Vakayı Başlat"}</span>
                          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </section>
            )}

            {/* 3. Pratik Bağlam / Örnek */}
            {node.realWorldLink && (
              <section className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                <div className="mb-1.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <Compass className="h-3.5 w-3.5 text-teal-400" />
                  <h3>Pratik Bağlam / Örnek</h3>
                </div>
                <p className="text-[13px] leading-relaxed text-slate-300">
                  {node.realWorldLink}
                </p>
              </section>
            )}

            {/* 4. Alt Kavramlar (varsa hızlı geçiş) */}
            {childNodes.length > 0 && (
              <section>
                <div className="mb-2.5 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <span className="flex items-center gap-2">
                    <Layers className="h-3.5 w-3.5 text-slate-400" />
                    <span>Alt Dallar ({childNodes.length})</span>
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {childNodes.map((child) => {
                    const childStatus =
                      STATUS_DISPLAY[statusOverrides[child.id] ?? child.status];
                    return (
                      <button
                        key={child.id}
                        type="button"
                        onClick={() => onNavigateToNode(child.id)}
                        className="group inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-left text-xs text-slate-300 transition hover:border-white/25 hover:bg-white/[0.08] hover:text-white"
                      >
                        <span
                          className="h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ backgroundColor: childStatus.dotColor }}
                        />
                        <span>{child.title}</span>
                        <ChevronRight className="h-3 w-3 text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-slate-300" />
                      </button>
                    );
                  })}
                </div>
              </section>
            )}
          </div>

          {/* Footer: Parent Navigation & ESC Hint */}
          <div className="shrink-0 border-t border-white/10 bg-[#070B14]/60 px-5 py-3.5">
            {parentNode ? (
              <button
                type="button"
                onClick={() => onNavigateToNode(parentNode.id)}
                className="group flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-left transition hover:border-sky-400/35 hover:bg-sky-500/10"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-300 transition group-hover:border-sky-400/30 group-hover:text-sky-300">
                    <ArrowUpLeft className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                      Üst Dala Geri Dön
                    </div>
                    <div className="truncate text-xs font-medium text-slate-100">
                      {parentNode.title}
                    </div>
                  </div>
                </div>
                <span className="shrink-0 font-mono text-[10px] text-slate-500 group-hover:text-sky-300">
                  Git →
                </span>
              </button>
            ) : (
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>Kök düğümdesiniz</span>
                <span className="rounded border border-white/10 bg-white/[0.03] px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                  ESC
                </span>
              </div>
            )}
          </div>
        </>
      )}
    </aside>
  );
}

export const NodeDrawer = memo(NodeDrawerComponent);
export default NodeDrawer;

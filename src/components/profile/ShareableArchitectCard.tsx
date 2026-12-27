"use client";

import { useState } from "react";
import { Share2, Copy, Check, TerminalSquare, Trophy, Star, Award } from "lucide-react";
import type { BadgeDefinition, RankTier } from "@/types/case";

interface ShareableArchitectCardProps {
  displayName: string;
  rank: RankTier;
  totalXp: number;
  solvedCount: number;
  totalCases: number;
  flawlessCount: number;
  unlockedBadges: BadgeDefinition[];
}

export function ShareableArchitectCard({
  displayName,
  rank,
  totalXp,
  solvedCount,
  totalCases,
  flawlessCount,
  unlockedBadges,
}: ShareableArchitectCardProps) {
  const [copied, setCopied] = useState(false);

  const shareText = `Anti-Vibecoding Arenası'nda rütbem: L${rank.level} ${rank.title} (${totalXp} XP)\nÇözülen Vakalar: ${solvedCount}/${totalCases} | Sıfır Hata: ${flawlessCount} | Rozet: ${unlockedBadges.length}\n\n"AI senin junior'ın, sen ise onu denetleyen Mimarsın."`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore clipboard failures
    }
  };

  const xShareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`;

  return (
    <section className="rounded-2xl border border-sky-400/25 bg-gradient-to-br from-[#0F1B33] via-[#131F3A] to-[#0E1629] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Share2 className="h-4 w-4 text-sky-300" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
            Paylaşılabilir Mimar Kartı
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-500/30 bg-[#0B1120]/80 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-400/45 transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-300" />
                Kopyalandı
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Özeti Kopyala
              </>
            )}
          </button>
          <a
            href={xShareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-400 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-sky-300 transition-colors"
          >
            X&apos;te Paylaş
          </a>
        </div>
      </div>

      {/* Visual Card Preview */}
      <div className="relative overflow-hidden rounded-2xl border border-white/12 bg-[#090F1E] p-5 shadow-2xl">
        <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-sky-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -left-12 -bottom-12 h-40 w-40 rounded-full bg-indigo-500/15 blur-3xl" />

        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-sky-300 font-semibold">
              <TerminalSquare className="h-4 w-4" />
              <span>Anti-Vibecoding Arena</span>
            </div>
            <div>
              <div className="text-lg font-semibold text-slate-50">{displayName}</div>
              <span
                className={`mt-1 inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${rank.badgeColor}`}
              >
                L{rank.level} · {rank.title}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
              <div className="flex items-center justify-center gap-1 font-mono text-sm font-bold text-amber-200">
                <Trophy className="h-3.5 w-3.5 text-amber-300" />
                {totalXp}
              </div>
              <div className="text-[10px] text-slate-400">XP</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
              <div className="font-mono text-sm font-bold text-emerald-300">
                {solvedCount}/{totalCases}
              </div>
              <div className="text-[10px] text-slate-400">Vaka</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
              <div className="flex items-center justify-center gap-1 font-mono text-sm font-bold text-sky-300">
                <Star className="h-3.5 w-3.5 text-amber-300" />
                {flawlessCount}
              </div>
              <div className="text-[10px] text-slate-400">Sıfır Hata</div>
            </div>
          </div>
        </div>

        {unlockedBadges.length > 0 && (
          <div className="relative mt-4 pt-3 border-t border-white/10 flex flex-wrap items-center gap-1.5">
            <Award className="h-3.5 w-3.5 text-amber-300 mr-1" />
            {unlockedBadges.map((b) => (
              <span
                key={b.id}
                className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-medium text-slate-200"
              >
                {b.title}
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

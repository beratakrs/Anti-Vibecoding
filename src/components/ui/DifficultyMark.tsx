import type { CaseDifficulty } from "@/types/case";

const DOT: Record<CaseDifficulty, string> = {
  Başlangıç: "bg-slate-500",
  Kolay: "bg-emerald-500/80",
  Orta: "bg-amber-500/80",
  Zor: "bg-rose-500/80",
};

/** Muted difficulty indicator: a small dot + plain text (no coloured pills). */
export function DifficultyMark({ level }: { level: CaseDifficulty }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[12px] text-slate-400">
      <span className={`h-1.5 w-1.5 rounded-full ${DOT[level]}`} />
      {level}
    </span>
  );
}

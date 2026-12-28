/**
 * "Sessiz Mühendislik" design tokens.
 * Surface: canvas #0B1120 → panel #0F1729. Hairline borders. One neutral accent.
 * Colour is reserved for meaning (error / success / difficulty), never decoration.
 */

export const hairline = "border-white/[0.08]";
export const hairlineSoft = "border-white/[0.06]";

/** Primary action: crisp high-contrast neutral (Vercel / Linear style). */
export const primaryButton =
  "inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-3 py-1.5 text-[13px] font-medium text-slate-900 transition-colors hover:bg-white cursor-pointer";

/** Secondary action: transparent with hairline border. */
export const secondaryButton =
  "inline-flex items-center gap-1.5 rounded-md border border-white/[0.12] px-3 py-1.5 text-[13px] font-medium text-slate-300 transition-colors hover:border-white/25 hover:text-slate-100 cursor-pointer";

export const sectionLabel =
  "text-[11px] font-medium uppercase tracking-[0.08em] text-slate-500";

export const monoMuted = "font-mono text-[11px] text-slate-500";

export const rowHover = "transition-colors hover:bg-white/[0.025]";

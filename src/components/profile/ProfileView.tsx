"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Trophy,
  Award,
  Sparkles,
  CheckCircle2,
  Lock,
  RotateCcw,
  ArrowRight,
  Cloud,
  Shield,
  Star,
  LogOut,
  LogIn,
} from "lucide-react";
import { ARCHITECTURE_TREE_DOMAINS, CASE_CATALOG } from "@/data/cases";
import { getActiveLessons } from "@/data/lessons";
import {
  BADGE_DEFINITIONS,
  RANK_TIERS,
  getRankForXp,
  getUnlockedBadges,
} from "@/engine/rankEngine";
import { resetProgress } from "@/engine/simulatorEngine";
import { resetLessonProgress } from "@/engine/lessonProgress";
import { resetDailyStreak } from "@/engine/dailyStreak";
import { useUnifiedProgress } from "@/hooks/useUnifiedProgress";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { ShareableArchitectCard } from "@/components/profile/ShareableArchitectCard";

const BADGE_ACCENT_STYLES = {
  sky: "border-sky-400/45 bg-sky-500/12 text-sky-200",
  emerald: "border-emerald-400/45 bg-emerald-500/12 text-emerald-200",
  amber: "border-amber-400/45 bg-amber-500/12 text-amber-200",
  indigo: "border-indigo-400/45 bg-indigo-500/12 text-indigo-200",
  rose: "border-rose-400/45 bg-rose-500/12 text-rose-200",
} as const;

export function ProfileView() {
  const { cases: progress, lessons: lessonProgress, totalXp } = useUnifiedProgress();
  const [confirmReset, setConfirmReset] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      void supabase.auth.getUser().then(({ data: { user } }) => {
        setUserEmail(user?.email ?? null);
      });
    }
  }, []);

  const handleSignOut = async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    setUserEmail(null);
  };

  const rank = getRankForXp(totalXp);
  const unlockedBadges = getUnlockedBadges(progress);
  const totalCases = CASE_CATALOG.length;
  const totalLessons = getActiveLessons().length;
  const solvedCount = progress.completedSlugs.length;
  const completedLessonsCount = lessonProgress.completedSlugs.length;
  const flawlessCount = progress.flawlessSlugs.length;

  const nextRecommendedCase =
    CASE_CATALOG.find(
      (c) => c.availability === "active" && !progress.completedSlugs.includes(c.slug)
    ) ?? CASE_CATALOG[0];

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 4000);
      return;
    }
    resetProgress();
    resetLessonProgress();
    resetDailyStreak();
    setConfirmReset(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Architect Scorecard */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 rounded-2xl border border-slate-400/15 bg-gradient-to-br from-[#121D36] via-[#111B30] to-[#0E1629] p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold ${rank.current.badgeColor}`}
                >
                  <Shield className="h-3.5 w-3.5" />
                  L{rank.current.level} · {rank.current.title}
                </span>
                <span className="rounded-lg border border-slate-500/25 bg-[#0B1120]/70 px-2.5 py-1 font-mono text-[11px] text-slate-300">
                  {userEmail ? userEmail : "Yerel Oturum"}
                </span>
              </div>
              <h1 className="text-2xl font-semibold tracking-tight text-slate-50">
                Mimar Karnesi
              </h1>
              <p className="text-xs text-slate-400 max-w-xl">
                {rank.current.tagline}
              </p>
            </div>

            <div className="flex flex-col items-end">
              <div className="flex items-center gap-1.5 font-mono text-2xl font-bold text-amber-200">
                <Trophy className="h-5 w-5 text-amber-300" />
                {totalXp} XP
              </div>
              {rank.next ? (
                <span className="text-[11px] text-slate-400">
                  {rank.next.title} için {Math.max(0, rank.next.minXp - totalXp)} XP kaldı
                </span>
              ) : (
                <span className="text-[11px] text-emerald-300">
                  En yüksek rütbeye ulaştın!
                </span>
              )}
            </div>
          </div>

          {/* Rank Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-[11px] text-slate-400 font-mono">
              <span>L{rank.current.level} ({rank.current.minXp} XP)</span>
              <span>%{rank.progressPercent}</span>
              <span>
                {rank.next ? `L${rank.next.level} (${rank.next.minXp} XP)` : "MAX"}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800/90">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 via-indigo-400 to-emerald-400 transition-all duration-500"
                style={{ width: `${Math.max(4, rank.progressPercent)}%` }}
              />
            </div>
          </div>

          {/* Quick Stats Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            <div className="rounded-xl border border-slate-400/12 bg-[#0B1120]/70 p-3">
              <div className="text-[11px] text-slate-400">Çözülen Vaka</div>
              <div className="mt-1 font-mono text-lg font-semibold text-slate-100">
                {solvedCount} / {totalCases}
              </div>
            </div>
            <div className="rounded-xl border border-slate-400/12 bg-[#0B1120]/70 p-3">
              <div className="text-[11px] text-slate-400">Tamamlanan Ders</div>
              <div className="mt-1 font-mono text-lg font-semibold text-emerald-300">
                {completedLessonsCount} / {totalLessons}
              </div>
            </div>
            <div className="rounded-xl border border-slate-400/12 bg-[#0B1120]/70 p-3">
              <div className="text-[11px] text-slate-400">Sıfır Hata</div>
              <div className="mt-1 flex items-center gap-1.5 font-mono text-lg font-semibold text-amber-200">
                <Star className="h-4 w-4 text-amber-300" />
                {flawlessCount}
              </div>
            </div>
            <div className="rounded-xl border border-slate-400/12 bg-[#0B1120]/70 p-3">
              <div className="text-[11px] text-slate-400">Rozet</div>
              <div className="mt-1 font-mono text-lg font-semibold text-sky-300">
                {unlockedBadges.length} / {BADGE_DEFINITIONS.length}
              </div>
            </div>
          </div>
        </div>

        {/* Right Card: Next Recommended Case + Cloud Sync Preview */}
        <div className="lg:col-span-4 flex flex-col justify-between gap-4 rounded-2xl border border-slate-400/15 bg-[#111B30]/95 p-5">
          <div className="space-y-3">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-sky-300">
              <Sparkles className="h-3.5 w-3.5" />
              Sıradaki Önerilen Vaka
            </div>
            <div className="rounded-xl border border-sky-400/25 bg-[#0C1425] p-4 space-y-2">
              <div className="flex items-center justify-between font-mono text-[10px] text-sky-300">
                <span>{nextRecommendedCase.code} · {nextRecommendedCase.difficulty}</span>
                <span className="text-amber-200">+{nextRecommendedCase.xpReward} XP</span>
              </div>
              <div className="text-sm font-semibold text-slate-100">
                {nextRecommendedCase.title}
              </div>
              <p className="text-[11px] leading-relaxed text-slate-400">
                {nextRecommendedCase.tagline}
              </p>
              <Link
                href={`/cases/${nextRecommendedCase.slug}`}
                className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-sky-400 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-300 transition-colors"
              >
                Arenada Başlat
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="rounded-xl border border-indigo-400/25 bg-indigo-500/8 p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs font-medium text-indigo-200">
              <span className="inline-flex items-center gap-1.5">
                <Cloud className="h-3.5 w-3.5" />
                Bulut Senkronizasyonu
              </span>
              <span
                className={`rounded px-1.5 py-0.5 font-mono text-[9px] ${
                  userEmail
                    ? "bg-emerald-500/20 text-emerald-300"
                    : "bg-indigo-500/20 text-indigo-200"
                }`}
              >
                {userEmail ? "AKTİF ✓" : "MİSAFİR"}
              </span>
            </div>

            {userEmail ? (
              <div className="space-y-2">
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  <strong>{userEmail}</strong> hesabıyla Supabase RLS korumalı veritabanına
                  senkronize ediliyorsun.
                </p>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-500/30 bg-[#0B1120]/80 px-2.5 py-1.5 text-[11px] font-medium text-slate-300 hover:border-rose-400/40 hover:text-rose-200 transition-colors cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Çıkış Yap
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Giriş yaptığında mevcut XP, çözülen vakalar ve rozetlerin otomatik olarak
                  hesabına aktarılır.
                </p>
                <Link
                  href="/auth"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/35 bg-sky-500/15 px-3 py-1.5 text-[11px] font-semibold text-sky-200 hover:bg-sky-400 hover:text-slate-950 transition-colors"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  Giriş Yap / Hesap Oluştur
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Shareable Architect Card */}
      <ShareableArchitectCard
        displayName={userEmail ? userEmail.split("@")[0] : "Misafir Mimar"}
        rank={rank.current}
        totalXp={totalXp}
        solvedCount={solvedCount}
        totalCases={totalCases}
        flawlessCount={flawlessCount}
        unlockedBadges={unlockedBadges}
      />

      {/* Architecture Domain Competency Breakdown */}
      <section className="rounded-2xl border border-slate-400/15 bg-[#111B30]/95 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
              Mimari Katman Yetkinlik Analizi
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Hangi yazılım katmanında güçlü olduğunu ve nerede pratik yapman gerektiğini gör.
            </p>
          </div>
          <Link
            href="/tree"
            className="text-xs font-medium text-sky-300 hover:text-sky-200 inline-flex items-center gap-1"
          >
            Mimari Ağacı Aç
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ARCHITECTURE_TREE_DOMAINS.map((domain) => {
            const domainCases = CASE_CATALOG.filter((c) => c.treeDomainId === domain.id);
            const done = domainCases.filter((c) =>
              progress.completedSlugs.includes(c.slug)
            ).length;
            const pct = domainCases.length
              ? Math.round((done / domainCases.length) * 100)
              : 0;

            return (
              <div
                key={domain.id}
                className="rounded-xl border border-slate-400/12 bg-[#0C1425] p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-semibold text-slate-100">
                      {domain.title}
                    </div>
                    <div className="text-[11px] text-slate-500">{domain.subtitle}</div>
                  </div>
                  <span className="font-mono text-xs font-semibold text-sky-300">
                    {done}/{domainCases.length} (%{pct})
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      pct === 100 ? "bg-emerald-400" : "bg-sky-400"
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Badges Showcase */}
      <section className="rounded-2xl border border-slate-400/15 bg-[#111B30]/95 p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Award className="h-4 w-4 text-amber-300" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
            Mimar Rozetleri ({unlockedBadges.length}/{BADGE_DEFINITIONS.length})
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {BADGE_DEFINITIONS.map((badge) => {
            const unlocked = badge.isUnlocked(progress);
            return (
              <div
                key={badge.id}
                className={`rounded-xl border p-4 space-y-1.5 transition-all ${
                  unlocked
                    ? BADGE_ACCENT_STYLES[badge.accent]
                    : "border-slate-500/15 bg-[#0C1425]/70 opacity-65"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-100">
                    {badge.title}
                  </span>
                  {unlocked ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                  ) : (
                    <Lock className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                  )}
                </div>
                <p className="text-[11px] leading-relaxed text-slate-300/90">
                  {badge.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Rank Ladder + Recent Attempts */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 rounded-2xl border border-slate-400/15 bg-[#111B30]/95 p-5 space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
            Rütbe Merdiveni
          </h2>
          <div className="space-y-2">
            {RANK_TIERS.map((tier) => {
              const reached = totalXp >= tier.minXp;
              const isCurrent = tier.level === rank.current.level;
              return (
                <div
                  key={tier.level}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 ${
                    isCurrent
                      ? "border-sky-400/50 bg-sky-500/10"
                      : reached
                      ? "border-emerald-400/25 bg-[#0D1527]"
                      : "border-slate-500/15 bg-[#0B1120]/60 opacity-60"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold shrink-0 ${tier.badgeColor}`}
                    >
                      L{tier.level} · {tier.title}
                    </span>
                    <span className="truncate text-[11px] text-slate-400 hidden sm:inline">
                      {tier.tagline}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-slate-300 shrink-0">
                    {tier.minXp}+ XP
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-slate-400/15 bg-[#111B30]/95 p-5 space-y-4">
          <div className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
              Son Çözülen Vakalar
            </h2>
            {progress.attempts.length === 0 ? (
              <div className="rounded-xl border border-slate-500/15 bg-[#0B1120]/70 p-6 text-center text-xs text-slate-400">
                Henüz tamamlanmış bir vaka yok. İlk vakanı çözerek geçmişini oluştur!
              </div>
            ) : (
              <div className="space-y-2 max-h-[260px] overflow-y-auto">
                {progress.attempts.map((a, idx) => {
                  const meta = CASE_CATALOG.find((c) => c.slug === a.slug);
                  return (
                    <div
                      key={`${a.slug}-${idx}`}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-400/12 bg-[#0C1425] px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-medium text-slate-100">
                          {meta ? `${meta.code} · ${meta.title}` : a.slug}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {new Date(a.completedAt).toLocaleString("tr-TR")}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {a.flawless && (
                          <span className="rounded bg-amber-500/15 border border-amber-400/35 px-1.5 py-0.5 text-[9px] font-semibold text-amber-200">
                            Sıfır Hata
                          </span>
                        )}
                        <span className="font-mono text-[11px] font-semibold text-emerald-300">
                          +{a.xpEarned} XP
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-400/12 flex items-center justify-between">
            <span className="text-[11px] text-slate-500">
              Test için yerel ilerlemeyi temizleyebilirsin
            </span>
            <button
              type="button"
              onClick={handleReset}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors cursor-pointer ${
                confirmReset
                  ? "border-rose-400/60 bg-rose-500/20 text-rose-200"
                  : "border-slate-600/35 bg-slate-800/60 text-slate-400 hover:text-slate-200"
              }`}
            >
              <RotateCcw className="h-3 w-3" />
              {confirmReset ? "Emin misin? Tekrar tıkla" : "İlerlemeyi Sıfırla"}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

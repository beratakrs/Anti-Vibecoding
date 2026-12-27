import type { BadgeDefinition, ProgressState, RankTier } from "@/types/case";

export const RANK_TIERS: RankTier[] = [
  {
    level: 1,
    title: "Prompt Operatörü",
    minXp: 0,
    maxXp: 250,
    tagline: "AI çıktısını incelemeden canlıya alan başlangıç seviyesi.",
    badgeColor: "text-slate-300 border-slate-500/40 bg-slate-800/70",
  },
  {
    level: 2,
    title: "F12 Gözlemcisi",
    minXp: 250,
    maxXp: 650,
    tagline: "Network ve Console okuyarak temel sızıntıları yakalar.",
    badgeColor: "text-sky-300 border-sky-400/40 bg-sky-500/15",
  },
  {
    level: 3,
    title: "API Dedektifi",
    minXp: 650,
    maxXp: 1100,
    tagline: "Client–Server sınırını, CORS ve yetkilendirmeyi denetler.",
    badgeColor: "text-indigo-300 border-indigo-400/40 bg-indigo-500/15",
  },
  {
    level: 4,
    title: "Veri Muhafızı",
    minXp: 1100,
    maxXp: 1500,
    tagline: "SQL darboğazlarını, RLS açıklarını ve veri sızıntılarını çözer.",
    badgeColor: "text-emerald-300 border-emerald-400/40 bg-emerald-500/15",
  },
  {
    level: 5,
    title: "Sistem Mimarı",
    minXp: 1500,
    maxXp: 2000,
    tagline: "Çok katmanlı üretim arızalarını ve ölçekleme sorunlarını çözer.",
    badgeColor: "text-amber-300 border-amber-400/40 bg-amber-500/15",
  },
  {
    level: 6,
    title: "Principal Auditor",
    minXp: 2000,
    maxXp: null,
    tagline: "AI ajanlarını uçtan uca mimari standartlarla yönetir.",
    badgeColor: "text-rose-300 border-rose-400/40 bg-rose-500/15",
  },
];

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: "first-diagnosis",
    title: "İlk Teşhis",
    description: "İlk üretim vakasını başarıyla teşhis et ve çöz.",
    accent: "sky",
    isUnlocked: (p) => p.completedSlugs.length >= 1,
  },
  {
    id: "flawless-auditor",
    title: "Keskin Göz",
    description: "Bir vakayı tek seferde, hiç yanlış mimari karar vermeden çöz.",
    accent: "amber",
    isUnlocked: (p) => p.flawlessSlugs.length >= 1,
  },
  {
    id: "security-shield",
    title: "Güvenlik Kalkanı",
    description: "API Key Sızıntısı (INC-01) ve IDOR (INC-04) vakalarını kapat.",
    accent: "rose",
    isUnlocked: (p) =>
      p.completedSlugs.includes("f12-api-key-leak") &&
      p.completedSlugs.includes("idor-invoice-exposure"),
  },
  {
    id: "db-guardian",
    title: "Veritabanı Muhafızı",
    description: "RLS Açığı (INC-02) ve N+1 SQL Çöküşü (INC-05) vakalarını çöz.",
    accent: "emerald",
    isUnlocked: (p) =>
      p.completedSlugs.includes("rls-open-database") &&
      p.completedSlugs.includes("n-plus-one-collapse"),
  },
  {
    id: "concurrency-master",
    title: "Eşzamanlılık Ustası",
    description: "Zor seviye Kupon Race Condition (INC-06) krizini atomik SQL ile çöz.",
    accent: "indigo",
    isUnlocked: (p) => p.completedSlugs.includes("coupon-race-condition"),
  },
  {
    id: "core-architect",
    title: "Çekirdek Mimar",
    description: "6 çekirdek vakanın tamamını bitirerek tüm mimari katmanları tamamla.",
    accent: "amber",
    isUnlocked: (p) => p.completedSlugs.length >= 6,
  },
];

export function calculateFlawlessBonus(baseXp: number, flawless: boolean): number {
  return flawless ? Math.round(baseXp * 0.25) : 0;
}

export function getUnlockedBadges(progress: ProgressState): BadgeDefinition[] {
  return BADGE_DEFINITIONS.filter((b) => b.isUnlocked(progress));
}

export function getRankForXp(xp: number): {
  current: RankTier;
  next: RankTier | null;
  progressPercent: number;
} {
  let current = RANK_TIERS[0];
  let next: RankTier | null = RANK_TIERS[1] ?? null;

  for (let i = 0; i < RANK_TIERS.length; i++) {
    const tier = RANK_TIERS[i];
    if (xp >= tier.minXp) {
      current = tier;
      next = RANK_TIERS[i + 1] ?? null;
    }
  }

  if (!next) {
    return { current, next: null, progressPercent: 100 };
  }

  const span = next.minXp - current.minXp;
  const gained = Math.max(0, xp - current.minXp);
  const progressPercent = Math.min(100, Math.round((gained / span) * 100));

  return { current, next, progressPercent };
}

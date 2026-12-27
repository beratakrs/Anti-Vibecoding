import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  GitBranch,
  Layers,
  ShieldAlert,
  Database,
  Bot,
  Trophy,
  Terminal,
} from "lucide-react";
import { SiteNavbar } from "@/components/layout/SiteNavbar";
import { StartPathRecommender } from "@/components/home/StartPathRecommender";
import { DailyAuditCard } from "@/components/daily/DailyAuditCard";
import { CASE_CATALOG } from "@/data/cases";
import { RANK_TIERS } from "@/engine/rankEngine";

const METHODOLOGY = [
  {
    step: "01",
    title: "Olayı Canlıda Yaşa",
    desc: "AI'ın üretip canlıya aldığı bozuk uygulamayı tetikle ve 2D mimari haritada akışın nerede kırıldığını gör.",
    icon: Terminal,
  },
  {
    step: "02",
    title: "F12 & DB / SQL Oku",
    desc: "Network headers, Console, Sources ve PostgreSQL RLS sekmesini inceleyip sızıntı kanıtını yakala.",
    icon: Database,
  },
  {
    step: "03",
    title: "Mimari Kararı Ver",
    desc: "Kozmetik tuzaklara düşmeden Client, Server ve DB sınırlarını doğru katmanda kilitle.",
    icon: ShieldAlert,
  },
  {
    step: "04",
    title: "AI'a Doğru Görevi Ver",
    desc: "Belirsiz prompt'lar yerine Cursor/Claude'a net mimari spesifikasyon vererek hatayı kalıcı çöz.",
    icon: Bot,
  },
];

export default function HomePage() {
  const activeCases = CASE_CATALOG.filter((c) => c.availability === "active");

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100">
      <div className="pointer-events-none fixed inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(56,189,248,0.11),transparent_65%)]" />
      <SiteNavbar />

      <main className="relative mx-auto max-w-[1280px] px-4 sm:px-6 py-12 sm:py-16 space-y-16">
        {/* Hero */}
        <section className="mx-auto max-w-3xl text-center space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-3.5 py-1 text-xs font-medium text-sky-200">
            <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
            AI Çağının Yazılım Mimarisi & Sistem Denetim Arenası
          </div>

          <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-slate-50 leading-[1.15]">
            Kod ezberleme.{" "}
            <span className="bg-gradient-to-r from-sky-300 via-indigo-300 to-emerald-300 bg-clip-text text-transparent">
              AI&apos;ın kurduğu sistemi denetle.
            </span>
          </h1>

          <p className="text-sm sm:text-base leading-relaxed text-slate-400 max-w-2xl mx-auto">
            LeetCode algoritma sorar. <strong className="text-slate-200">Anti-Vibecoding</strong> ise
            gerçek üretim vakalarını önüne koyar: sızan API anahtarları, açık kalan veritabanı RLS
            kapıları, SQL darboğazları ve kırık API akışları. Kök nedeni bul, mimariyi düzelt ve
            AI&apos;a doğru görevi vererek rütbeni yükselt.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/learn"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-xs sm:text-sm font-semibold text-slate-950 hover:bg-emerald-300 transition-all shadow-[0_0_28px_rgba(52,211,153,0.24)]"
            >
              <BookOpen className="h-4 w-4" />
              Görsel Eğitimlere Başla (Sıfır Kod)
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/cases"
              className="inline-flex items-center gap-2 rounded-xl border border-sky-400/35 bg-sky-500/15 px-5 py-3 text-xs sm:text-sm font-semibold text-sky-100 hover:bg-sky-500/25 transition-colors"
            >
              <Layers className="h-4 w-4 text-sky-300" />
              Vaka Arenası ({CASE_CATALOG.length})
            </Link>
            <Link
              href="/tree"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-400/20 bg-[#121C32] px-5 py-3 text-xs sm:text-sm font-semibold text-slate-200 hover:border-indigo-400/40 hover:bg-[#17233E] transition-colors"
            >
              <GitBranch className="h-4 w-4 text-indigo-300" />
              Mimari Ağaç
            </Link>
          </div>
        </section>

        {/* Smart Start Path Recommender */}
        <StartPathRecommender />

        {/* Daily 60-Second Code Radar */}
        <DailyAuditCard />

        {/* 4-Step Arena Methodology */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
              Nasıl Çalışır? — 4 Adımlı Denetim Döngüsü
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {METHODOLOGY.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-2xl border border-slate-400/15 bg-[#111B30]/90 p-5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-400/25 bg-[#16223C] text-sky-300">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="font-mono text-xs font-semibold text-slate-500">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-100">{item.title}</h3>
                  <p className="text-xs leading-relaxed text-slate-400">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Active Starter Cases */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
                Hemen Çözebileceğin Aktif Vakalar
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Kayıt gerekmeden tarayıcıda doğrudan simülasyona başla.
              </p>
            </div>
            <Link
              href="/cases"
              className="text-xs font-medium text-sky-300 hover:text-sky-200 inline-flex items-center gap-1"
            >
              Tüm katalog ({CASE_CATALOG.length})
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeCases.map((c) => (
              <Link
                key={c.slug}
                href={`/cases/${c.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-slate-400/15 bg-[#111B30]/95 p-5 hover:border-sky-400/45 hover:bg-[#15213A] transition-all"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-sky-300">
                      {c.code} · {c.category}
                    </span>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-semibold border ${
                          c.difficulty === "Kolay"
                            ? "border-emerald-400/30 bg-emerald-500/12 text-emerald-300"
                            : c.difficulty === "Orta"
                            ? "border-amber-400/30 bg-amber-500/12 text-amber-200"
                            : "border-rose-400/30 bg-rose-500/12 text-rose-300"
                        }`}
                      >
                        {c.difficulty}
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-amber-200">
                        +{c.xpReward} XP
                      </span>
                    </div>
                  </div>
                  <h3 className="text-base font-semibold text-slate-100 group-hover:text-sky-200 transition-colors">
                    {c.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-400">{c.tagline}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-400/10 flex items-center justify-between text-xs font-medium text-sky-300">
                  <span>Arenada Aç</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Rank Ladder Preview */}
        <section className="rounded-2xl border border-slate-400/15 bg-[#0F172A]/95 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-amber-300" />
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
                Mimar Rütbe Sistemi
              </h2>
            </div>
            <span className="text-xs text-slate-400">
              Kolaydan zora vakaları çözdükçe XP kazan ve rütbe atla
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {RANK_TIERS.map((tier) => (
              <div
                key={tier.level}
                className="rounded-xl border border-slate-400/12 bg-[#131E35]/80 p-3.5 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${tier.badgeColor}`}
                  >
                    L{tier.level} · {tier.title}
                  </span>
                  <span className="font-mono text-[10px] text-slate-400">
                    {tier.minXp}+ XP
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-400">
                  {tier.tagline}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

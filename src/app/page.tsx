import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteNavbar } from "@/components/layout/SiteNavbar";
import { StartPathRecommender } from "@/components/home/StartPathRecommender";
import { DailyAuditCard } from "@/components/daily/DailyAuditCard";
import { DifficultyMark } from "@/components/ui/DifficultyMark";
import {
  monoMuted,
  primaryButton,
  rowHover,
  secondaryButton,
  sectionLabel,
} from "@/components/ui/styles";
import { CASE_CATALOG } from "@/data/cases";
import { getActiveLessons } from "@/data/lessons";
import { RANK_TIERS } from "@/engine/rankEngine";

const METHOD = [
  {
    step: "01",
    title: "Olayı tetikle",
    desc: "AI'ın yazıp canlıya aldığı bozuk uygulamayı çalıştır ve akışın nerede koptuğunu gör.",
  },
  {
    step: "02",
    title: "Kanıtı bul",
    desc: "Vakaya uygun araçta (F12, SQL, Terminal, Sunucu logları) kök nedeni işaretle.",
  },
  {
    step: "03",
    title: "Mimari kararı ver",
    desc: "Kozmetik yamaları ele ve sorunu doğru katmanda çözen seçeneği seç.",
  },
  {
    step: "04",
    title: "AI'a doğru görevi ver",
    desc: "Belirsiz şikâyet yerine net bir mimari spesifikasyon yaz.",
  },
];

export default function HomePage() {
  const activeCases = CASE_CATALOG.filter((c) => c.availability === "active");
  const lessonCount = getActiveLessons().length;
  const featured = activeCases.slice(0, 8);

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100">
      <SiteNavbar />

      <main className="mx-auto max-w-[1100px] px-4 sm:px-6">
        {/* Hero */}
        <section className="max-w-2xl pb-14 pt-16 sm:pt-20">
          <p className={monoMuted}>Anti-Vibecoding</p>
          <h1 className="mt-4 text-3xl font-semibold leading-[1.15] tracking-tight text-slate-100 sm:text-[40px]">
            AI&apos;ın yazdığı sistemi denetlemeyi öğren.
          </h1>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-slate-400">
            Kod ezberlemek yok. Gerçek üretim hatalarını incele, kök nedeni bul,
            doğru mimari kararı ver ve AI&apos;a net bir görev yaz.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-2">
            <Link href="/learn" className={primaryButton}>
              Eğitimlere başla
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link href="/cases" className={secondaryButton}>
              Vakalara göz at
            </Link>
          </div>
          <p className={`${monoMuted} mt-6`}>
            {lessonCount} ders · {activeCases.length} vaka · 5 çalışma alanı
          </p>
        </section>

        {/* Method */}
        <section className="border-t border-white/[0.07] py-10">
          <h2 className={sectionLabel}>Nasıl çalışır</h2>
          <ol className="mt-5 grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
            {METHOD.map((m) => (
              <li key={m.step}>
                <span className="font-mono text-[11px] text-slate-600">
                  {m.step}
                </span>
                <h3 className="mt-1 text-[14px] font-medium text-slate-200">
                  {m.title}
                </h3>
                <p className="mt-1 text-[13px] leading-relaxed text-slate-500">
                  {m.desc}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* Start path */}
        <section className="border-t border-white/[0.07] py-10">
          <StartPathRecommender />
        </section>

        {/* Daily radar */}
        <section className="border-t border-white/[0.07] py-10">
          <DailyAuditCard />
        </section>

        {/* Cases list */}
        <section className="border-t border-white/[0.07] py-10">
          <div className="flex items-baseline justify-between">
            <h2 className={sectionLabel}>Vakalar</h2>
            <Link
              href="/cases"
              className="text-[12px] text-slate-400 transition-colors hover:text-slate-100"
            >
              Tümünü gör ({activeCases.length}) →
            </Link>
          </div>

          <div className="mt-4 divide-y divide-white/[0.06] border-y border-white/[0.06]">
            {featured.map((c) => (
              <Link
                key={c.slug}
                href={`/cases/${c.slug}`}
                className={`grid grid-cols-12 items-center gap-3 px-1 py-3 ${rowHover}`}
              >
                <span className="col-span-3 font-mono text-[12px] text-slate-500 sm:col-span-2">
                  {c.code}
                </span>
                <span className="col-span-9 text-[14px] text-slate-200 sm:col-span-6">
                  {c.title}
                </span>
                <span className="hidden sm:col-span-2 sm:block">
                  <DifficultyMark level={c.difficulty} />
                </span>
                <span className="hidden text-right font-mono text-[12px] text-slate-500 sm:col-span-2 sm:block">
                  +{c.xpReward} XP
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Ranks */}
        <section className="border-t border-white/[0.07] py-10 pb-20">
          <h2 className={sectionLabel}>Rütbeler</h2>
          <p className="mt-2 text-[13px] text-slate-500">
            Ders, vaka ve günlük radardan kazandığın XP ile yükselirsin.
          </p>
          <ul className="mt-5 grid grid-cols-1 gap-x-10 gap-y-3 sm:grid-cols-2">
            {RANK_TIERS.map((tier) => (
              <li
                key={tier.level}
                className="flex items-baseline gap-3 border-b border-white/[0.05] pb-3"
              >
                <span className="w-7 font-mono text-[11px] text-slate-600">
                  L{tier.level}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] text-slate-200">{tier.title}</div>
                  <div className="mt-0.5 text-[12px] leading-snug text-slate-500">
                    {tier.tagline}
                  </div>
                </div>
                <span className="font-mono text-[11px] text-slate-600">
                  {tier.minXp}+
                </span>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}

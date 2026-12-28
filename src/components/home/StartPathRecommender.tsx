"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Compass,
  Cpu,
  Layers,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

type PersonaId = "zero-code" | "vibecoder" | "architect";

const PERSONAS: {
  id: PersonaId;
  badge: string;
  title: string;
  description: string;
  accentClass: string;
  recommendedLesson: {
    code: string;
    title: string;
    slug: string;
    duration: string;
  };
  recommendedCase: {
    code: string;
    title: string;
    slug: string;
    xp: number;
  };
  summaryNote: string;
}[] = [
  {
    id: "zero-code",
    badge: "KEŞİF • SIFIR KOD",
    title: "Hiç kod bilmiyorum, AI ile yeni başladım",
    description:
      "Tarayıcı, sunucu, API, F12 ve .env kavramlarını uzun yazı okumadan 3 dakikalık canlı deneylerle öğrenmek istiyorum.",
    accentClass: "border-emerald-400/45 bg-emerald-500/12 text-emerald-200",
    recommendedLesson: {
      code: "WEB-01",
      title: "Tarayıcı vs Sunucu: İnternet Aslında Nasıl Çalışır?",
      slug: "tarayici-vs-sunucu",
      duration: "3 dk",
    },
    recommendedCase: {
      code: "INC-00A",
      title: "Butona Basıyorum Hiçbir Şey Olmuyor (404)",
      slug: "broken-button-404",
      xp: 50,
    },
    summaryNote:
      "Önerilen Rota: 'Sıfırdan İlk 15 Dakika' rotasıyla 5 Keşif dersini bitir, ardından INC-00A/B/C başlangıç vakalarını çöz.",
  },
  {
    id: "vibecoder",
    badge: "TEMEL & UYGULAMA • VİBECODER",
    title: "AI ile uygulama yapıyorum ama hatalarda tıkanıyorum",
    description:
      "Siteyi ayağa kaldırıyorum ama canlıda API key sızıntısı, RLS yetki hatası veya sonsuz loading çıkınca ne yapacağımı bilemiyorum.",
    accentClass: "border-sky-400/45 bg-sky-500/12 text-sky-200",
    recommendedLesson: {
      code: "SEC-02",
      title: "Row Level Security (RLS): Veritabanının Görünmez Bekçisi",
      slug: "supabase-rls-kapi-bekcisi",
      duration: "5 dk",
    },
    recommendedCase: {
      code: "INC-01",
      title: "F12 Açıldı, Her Şey Sızdı (API Key)",
      slug: "f12-api-key-leak",
      xp: 100,
    },
    summaryNote:
      "Önerilen Rota: 'Canlıya Çıkmadan Güvenlik Zırhı' rotasıyla zırhını kur, ardından INC-01, INC-02 ve INC-04 vakalarında canlı denetim yap.",
  },
  {
    id: "architect",
    badge: "DERİNLİK • KIDEMLİ MİMAR",
    title: "Geliştiriciyim, ileri güvenlik & ölçek denetliyorum",
    description:
      "N+1 sorgu fırtınaları, Race Condition kilitleri, sahte ödeme Webhook'ları ve AI Prompt Injection açıklarını test etmek istiyorum.",
    accentClass: "border-rose-400/45 bg-rose-500/12 text-rose-200",
    recommendedLesson: {
      code: "SYS-02",
      title: "Race Condition: Aynı Milisaniyede 2 İstek Sistemi Nasıl Kırar?",
      slug: "race-condition-ve-atomik-kilit",
      duration: "6 dk",
    },
    recommendedCase: {
      code: "INC-07",
      title: "Ödeme Yapmadan Pro Üyelik Açıldı (Webhook)",
      slug: "webhook-fake-payment",
      xp: 450,
    },
    summaryNote:
      "Önerilen Rota: Doğrudan Derinlik dersleri ve Zor seviye üretim krizlerine (INC-05 → INC-08) gir, kusursuz (+25% Flawless) XP topla.",
  },
];

export function StartPathRecommender() {
  const [selectedId, setSelectedId] = useState<PersonaId>("zero-code");
  const active = PERSONAS.find((p) => p.id === selectedId) ?? PERSONAS[0];

  return (
    <section className="rounded-2xl border border-slate-400/15 bg-gradient-to-br from-[#111B30] via-[#0E172A] to-[#0B1120] p-5 sm:p-7 space-y-5 shadow-[0_12px_40px_rgba(2,6,23,0.45)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
            <Compass className="h-3.5 w-3.5" />
            20 Saniyede Kişisel Başlangıç Rotanı Seç
          </div>
          <h2 className="mt-1 text-lg sm:text-xl font-bold text-slate-100">
            Nereden Başlamalıyım?
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-400/20 bg-[#0A1020] px-3 py-1 text-[11px] text-slate-300">
          <Sparkles className="h-3 w-3 text-sky-300" />
          Seviyene göre anında öneri
        </span>
      </div>

      {/* 3 Persona Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {PERSONAS.map((p) => {
          const isSelected = p.id === selectedId;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedId(p.id)}
              className={`rounded-xl border p-4 text-left transition-all cursor-pointer ${
                isSelected
                  ? "border-sky-400/55 bg-[#152340] shadow-[0_0_24px_rgba(56,189,248,0.12)]"
                  : "border-slate-400/15 bg-[#0C1426] hover:border-slate-400/35"
              }`}
            >
              <span
                className={`inline-block rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold ${p.accentClass}`}
              >
                {p.badge}
              </span>
              <div className="mt-2.5 text-sm font-semibold text-slate-100 leading-snug">
                {p.title}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                {p.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Personalized Action Strip */}
      <div className="rounded-xl border border-sky-400/25 bg-[#0A1122] p-4 sm:p-5 space-y-4">
        <div className="flex items-start gap-2.5 text-xs text-slate-300">
          <ShieldCheck className="h-4 w-4 text-emerald-300 shrink-0 mt-0.5" />
          <p className="leading-relaxed">{active.summaryNote}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Link
            href={`/learn/${active.recommendedLesson.slug}`}
            className="group flex items-center justify-between gap-3 rounded-xl border border-emerald-400/35 bg-emerald-500/10 p-3.5 hover:bg-emerald-500/18 transition-colors"
          >
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold text-emerald-300">
                <BookOpen className="h-3 w-3" />
                1. ÖNERİLEN GÖRSEL DERS · {active.recommendedLesson.code} ({active.recommendedLesson.duration})
              </div>
              <div className="mt-1 truncate text-xs sm:text-sm font-semibold text-slate-100">
                {active.recommendedLesson.title}
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-emerald-300 shrink-0 transition-transform group-hover:translate-x-0.5" />
          </Link>

          <Link
            href={`/cases/${active.recommendedCase.slug}`}
            className="group flex items-center justify-between gap-3 rounded-xl border border-sky-400/35 bg-sky-500/10 p-3.5 hover:bg-sky-500/18 transition-colors"
          >
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold text-sky-300">
                <Layers className="h-3 w-3" />
                2. ÖNERİLEN İLK VAKA · {active.recommendedCase.code} (+{active.recommendedCase.xp} XP)
              </div>
              <div className="mt-1 truncate text-xs sm:text-sm font-semibold text-slate-100">
                {active.recommendedCase.title}
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-sky-300 shrink-0 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
          <span className="inline-flex items-center gap-1.5">
            <Cpu className="h-3.5 w-3.5 text-indigo-300" />
            20 İnteraktif Görsel Ders + 11 Canlı Vaka Simülasyonu
          </span>
          <Link href="/learn" className="text-sky-300 hover:text-sky-200 font-medium">
            Tüm Eğitimlere Git →
          </Link>
        </div>
      </div>
    </section>
  );
}

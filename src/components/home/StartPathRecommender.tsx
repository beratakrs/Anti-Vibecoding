"use client";

import { useState } from "react";
import Link from "next/link";
import { sectionLabel } from "@/components/ui/styles";

type PersonaId = "zero-code" | "vibecoder" | "architect";

const PERSONAS: {
  id: PersonaId;
  title: string;
  description: string;
  lesson: { code: string; title: string; slug: string; duration: string };
  caseItem: { code: string; title: string; slug: string; xp: number };
  note: string;
}[] = [
  {
    id: "zero-code",
    title: "Hiç kod bilmiyorum, AI ile yeni başladım",
    description:
      "Tarayıcı, sunucu, API ve .env kavramlarını kısa interaktif denemelerle öğrenmek istiyorum.",
    lesson: {
      code: "WEB-01",
      title: "Tarayıcı vs Sunucu: İnternet aslında nasıl çalışır?",
      slug: "tarayici-vs-sunucu",
      duration: "3 dk",
    },
    caseItem: {
      code: "INC-00A",
      title: "Butona basıyorum, hiçbir şey olmuyor",
      slug: "broken-button-404",
      xp: 50,
    },
    note: "Önce \"Sıfırdan İlk 15 Dakika\" rotasındaki 5 dersi bitir, sonra INC-00A/B/C vakalarını çöz.",
  },
  {
    id: "vibecoder",
    title: "AI ile uygulama yapıyorum ama hatada tıkanıyorum",
    description:
      "Canlıda API key sızıntısı, RLS hatası ya da sonsuz loading çıkınca ne yapacağımı bilmiyorum.",
    lesson: {
      code: "SEC-02",
      title: "Row Level Security: veritabanının görünmez bekçisi",
      slug: "supabase-rls-kapi-bekcisi",
      duration: "5 dk",
    },
    caseItem: {
      code: "INC-01",
      title: "F12 açıldı, her şey sızdı",
      slug: "f12-api-key-leak",
      xp: 100,
    },
    note: "\"Canlıya Çıkmadan Güvenlik Zırhı\" rotasını izle, ardından INC-01, INC-02 ve INC-04'ü çöz.",
  },
  {
    id: "architect",
    title: "Geliştiriciyim, ileri güvenlik ve ölçek denetliyorum",
    description:
      "N+1 sorgu, race condition, webhook imzası ve prompt injection gibi konuları test etmek istiyorum.",
    lesson: {
      code: "SYS-02",
      title: "Race condition: aynı milisaniyede gelen iki istek",
      slug: "race-condition-ve-atomik-kilit",
      duration: "6 dk",
    },
    caseItem: {
      code: "INC-07",
      title: "Ödeme yapmadan Pro üyelik açıldı",
      slug: "webhook-fake-payment",
      xp: 450,
    },
    note: "Doğrudan zor seviyedeki vakalara (INC-05 → INC-13) geç ve hatasız çözerek bonus XP topla.",
  },
];

export function StartPathRecommender() {
  const [selectedId, setSelectedId] = useState<PersonaId>("zero-code");
  const active = PERSONAS.find((p) => p.id === selectedId) ?? PERSONAS[0];

  return (
    <div>
      <h2 className={sectionLabel}>Nereden başlamalıyım</h2>

      <div
        role="radiogroup"
        aria-label="Seviye seçimi"
        className="mt-4 divide-y divide-white/[0.06] border-y border-white/[0.06]"
      >
        {PERSONAS.map((p) => {
          const selected = p.id === selectedId;
          return (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setSelectedId(p.id)}
              className="flex w-full cursor-pointer items-start gap-3 px-1 py-3 text-left transition-colors hover:bg-white/[0.025]"
            >
              <span
                className={`mt-[5px] flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border ${
                  selected ? "border-slate-200" : "border-white/20"
                }`}
              >
                {selected && <span className="h-1.5 w-1.5 rounded-full bg-slate-200" />}
              </span>
              <span className="min-w-0">
                <span
                  className={`block text-[14px] ${
                    selected ? "text-slate-100" : "text-slate-300"
                  }`}
                >
                  {p.title}
                </span>
                <span className="mt-0.5 block text-[13px] leading-snug text-slate-500">
                  {p.description}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-5 space-y-3 text-[13px]">
        <p className="text-slate-400">{active.note}</p>
        <div className="flex flex-col gap-2 sm:flex-row sm:gap-8">
          <Link
            href={`/learn/${active.lesson.slug}`}
            className="group text-slate-300 transition-colors hover:text-slate-100"
          >
            <span className="font-mono text-[11px] text-slate-600">
              Ders · {active.lesson.code} · {active.lesson.duration}
            </span>
            <span className="mt-0.5 block underline decoration-white/15 underline-offset-4 group-hover:decoration-white/40">
              {active.lesson.title} →
            </span>
          </Link>
          <Link
            href={`/cases/${active.caseItem.slug}`}
            className="group text-slate-300 transition-colors hover:text-slate-100"
          >
            <span className="font-mono text-[11px] text-slate-600">
              Vaka · {active.caseItem.code} · +{active.caseItem.xp} XP
            </span>
            <span className="mt-0.5 block underline decoration-white/15 underline-offset-4 group-hover:decoration-white/40">
              {active.caseItem.title} →
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import { SiteNavbar } from "@/components/layout/SiteNavbar";
import { LearnCatalogView } from "@/components/learn/LearnCatalogView";

export const metadata: Metadata = {
  title: "Görsel Eğitimler | Anti-Vibecoding",
  description:
    "Hiç kod bilmeyenlerden kıdemli mimarlara: tarayıcı, sunucu, API, veritabanı ve güvenlik sistemlerini 3 dakikalık interaktif deneylerle öğren.",
};

export default function LearnPage() {
  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100">
      <SiteNavbar />
      <main>
        <LearnCatalogView />
      </main>
    </div>
  );
}

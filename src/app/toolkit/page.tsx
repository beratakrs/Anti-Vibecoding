import type { Metadata } from "next";
import { SiteNavbar } from "@/components/layout/SiteNavbar";
import { ToolkitView } from "@/components/toolkit/ToolkitView";

export const metadata: Metadata = {
  title: "Denetim Araçları & Prompt Kasası | Anti-Vibecoding",
  description:
    "Çözdüğün vakalardan açılan .cursorrules / CLAUDE.md denetim prompt'ları ve canlıya çıkış öncesi 12 kritik güvenlik kontrolü.",
};

export default function ToolkitPage() {
  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100">
      <SiteNavbar />
      <main>
        <ToolkitView />
      </main>
    </div>
  );
}

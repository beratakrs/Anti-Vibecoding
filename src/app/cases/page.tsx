import { SiteNavbar } from "@/components/layout/SiteNavbar";
import { CasesCatalogView } from "@/components/catalog/CasesCatalogView";

export default function CasesPage() {
  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100">
      <SiteNavbar />
      <main className="mx-auto max-w-[1100px] px-4 py-10 sm:px-6">
        <CasesCatalogView />
      </main>
    </div>
  );
}

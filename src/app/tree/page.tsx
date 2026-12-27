import { SiteNavbar } from "@/components/layout/SiteNavbar";
import { DevTreeCanvas } from "@/components/devtree/DevTreeCanvas";

export default function TreePage() {
  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#0B1120] text-slate-100">
      <SiteNavbar />
      <main className="relative flex-1 w-full overflow-hidden">
        <DevTreeCanvas />
      </main>
    </div>
  );
}

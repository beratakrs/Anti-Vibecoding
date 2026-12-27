import { SiteNavbar } from "@/components/layout/SiteNavbar";
import { ProfileView } from "@/components/profile/ProfileView";

export default function ProfilePage() {
  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100">
      <div className="pointer-events-none fixed inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_at_top,rgba(56,189,248,0.09),transparent_65%)]" />
      <SiteNavbar />
      <main className="relative mx-auto max-w-[1280px] px-4 sm:px-6 py-8">
        <ProfileView />
      </main>
    </div>
  );
}

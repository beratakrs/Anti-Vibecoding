"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  TerminalSquare,
  Mail,
  Lock,
  Github,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Database,
} from "lucide-react";
import {
  getSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import { syncGuestProgressWithCloud } from "@/lib/supabase/syncProgress";
import { loadProgress, overwriteLocalProgress } from "@/engine/simulatorEngine";

export function AuthView() {
  const router = useRouter();
  const configured = isSupabaseConfigured();

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleEmailAuth = async (e: FormEvent) => {
    e.preventDefault();
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    setLoading(true);
    setErrorMsg(null);
    setInfoMsg(null);

    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) {
          setErrorMsg(error.message);
          return;
        }
        const merged = await syncGuestProgressWithCloud(loadProgress());
        if (merged) overwriteLocalProgress(merged);
        router.push("/profile");
        router.refresh();
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (error) {
          setErrorMsg(error.message);
          return;
        }
        if (data.session) {
          const merged = await syncGuestProgressWithCloud(loadProgress());
          if (merged) overwriteLocalProgress(merged);
          router.push("/profile");
          router.refresh();
        } else {
          setInfoMsg(
            "Doğrulama bağlantısı e-posta adresine gönderildi. Gelen kutunu kontrol et."
          );
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGitHubAuth = async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    setLoading(true);
    setErrorMsg(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "github",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) {
      setErrorMsg(error.message);
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md space-y-6">
      <div className="text-center space-y-2">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl border border-sky-400/30 bg-[#131E36] text-sky-300 shadow-[0_0_24px_rgba(56,189,248,0.18)]">
          <TerminalSquare className="h-5 w-5" />
        </div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-50">
          {mode === "signin" ? "Mimar Hesabına Giriş Yap" : "Mimar Hesabı Oluştur"}
        </h1>
        <p className="text-xs text-slate-400">
          Misafir olarak çözdüğün tüm vakalar ve XP puanların giriş yaptığında otomatik
          olarak hesabına aktarılır.
        </p>
      </div>

      {!configured ? (
        <div className="rounded-2xl border border-amber-400/35 bg-[#111B30]/95 p-5 space-y-4">
          <div className="flex items-start gap-2.5 text-amber-200">
            <Database className="h-5 w-5 shrink-0 text-amber-300 mt-0.5" />
            <div className="space-y-1">
              <div className="text-xs font-semibold">
                Supabase Ortam Değişkenleri Henüz Tanımlanmadı
              </div>
              <p className="text-[11px] leading-relaxed text-slate-300">
                Uygulama şu an yerel (misafir) modda sorunsuz çalışıyor. Bulut hesap
                senkronizasyonunu aktifleştirmek için 3 adım yeterli:
              </p>
            </div>
          </div>

          <ol className="space-y-2 text-xs text-slate-300 list-decimal list-inside">
            <li>
              Supabase projenin SQL Editor ekranında{" "}
              <code className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-sky-300">
                supabase/migrations/001_initial_schema.sql
              </code>{" "}
              dosyasını çalıştır.
            </li>
            <li>
              <code className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-sky-300">
                .env.example
              </code>{" "}
              dosyasını{" "}
              <code className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
                .env.local
              </code>{" "}
              olarak kopyalayıp URL ve Anon Key bilgilerini yapıştır.
            </li>
            <li>Dev sunucusunu yeniden başlat — bu ekran otomatik olarak aktifleşir.</li>
          </ol>

          <Link
            href="/cases"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-sky-400 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-sky-300 transition-colors"
          >
            Misafir Olarak Vakalara Devam Et
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-400/15 bg-[#111B30]/95 p-6 space-y-5">
          {/* Mode Switcher */}
          <div className="grid grid-cols-2 rounded-xl border border-slate-400/15 bg-[#0B1120] p-1 text-xs font-medium">
            <button
              type="button"
              onClick={() => {
                setMode("signin");
                setErrorMsg(null);
                setInfoMsg(null);
              }}
              className={`rounded-lg py-2 transition-colors cursor-pointer ${
                mode === "signin"
                  ? "bg-[#17233E] text-sky-200"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Giriş Yap
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setErrorMsg(null);
                setInfoMsg(null);
              }}
              className={`rounded-lg py-2 transition-colors cursor-pointer ${
                mode === "signup"
                  ? "bg-[#17233E] text-sky-200"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Kayıt Ol
            </button>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={handleGitHubAuth}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-400/20 bg-[#16223C] px-4 py-2.5 text-xs font-semibold text-slate-100 hover:border-sky-400/40 hover:bg-[#1B2948] transition-colors cursor-pointer disabled:opacity-60"
          >
            <Github className="h-4 w-4" />
            GitHub ile Devam Et
          </button>

          <div className="relative flex items-center justify-center">
            <div className="w-full border-t border-slate-400/12" />
            <span className="bg-[#111B30] px-3 text-[10px] uppercase tracking-wider text-slate-500">
              veya e-posta ile
            </span>
            <div className="w-full border-t border-slate-400/12" />
          </div>

          <form onSubmit={handleEmailAuth} className="space-y-3.5">
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-300">E-posta</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="mimar@domain.com"
                  className="w-full rounded-xl border border-slate-400/20 bg-[#0B1120] py-2 pl-9 pr-3 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-sky-400/50"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-300">Şifre</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="En az 6 karakter"
                  className="w-full rounded-xl border border-slate-400/20 bg-[#0B1120] py-2 pl-9 pr-3 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-sky-400/50"
                />
              </div>
            </div>

            {errorMsg && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-400/35 bg-rose-500/10 p-3 text-xs text-rose-200">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {infoMsg && (
              <div className="flex items-start gap-2 rounded-xl border border-emerald-400/35 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
                <span>{infoMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-400 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-sky-300 transition-colors cursor-pointer disabled:opacity-60"
            >
              {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {mode === "signin" ? "Giriş Yap" : "Hesap Oluştur"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

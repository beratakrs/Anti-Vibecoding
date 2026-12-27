"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Cloud,
  Database,
  Gauge,
  Laptop,
  Loader2,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Zap,
} from "lucide-react";

/* ============================================================================
 * 6. ASYNC LOADING TRAP (L1-01)
 * ============================================================================ */
export function AsyncLoadingTrapPlayground() {
  const [hasTryFinally, setHasTryFinally] = useState(false);
  const [status, setStatus] = useState<"idle" | "stuck" | "handled">("idle");

  const triggerRequest = (safeMode: boolean) => {
    setHasTryFinally(safeMode);
    setStatus(safeMode ? "handled" : "stuck");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-400/15 bg-[#0D1528] p-3.5">
        <span className="text-xs text-slate-300">
          Senaryo: Sunucu beklenmedik şekilde <strong className="text-rose-300">500 Error</strong> dönüyor.
        </span>
        <div className="flex items-center gap-1.5 rounded-lg bg-[#080E1C] p-1 border border-slate-400/15">
          <button
            type="button"
            onClick={() => triggerRequest(false)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
              !hasTryFinally
                ? "bg-rose-500/20 text-rose-200 border border-rose-400/40"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            try/finally YOK (AI Hata)
          </button>
          <button
            type="button"
            onClick={() => triggerRequest(true)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
              hasTryFinally
                ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/40"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            try / catch / finally VAR
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => triggerRequest(hasTryFinally)}
          className="inline-flex items-center gap-2 rounded-xl bg-sky-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-300 cursor-pointer"
        >
          <Zap className="h-3.5 w-3.5" />
          Bozuk API İsteğini Tetikle (500 Error)
        </button>
      </div>

      <div
        className={`rounded-xl border p-4 text-xs ${
          status === "stuck"
            ? "border-rose-400/45 bg-rose-500/10 text-rose-100"
            : status === "handled"
            ? "border-emerald-400/45 bg-emerald-500/10 text-emerald-100"
            : "border-slate-400/15 bg-[#0A1020] text-slate-400"
        }`}
      >
        {status === "idle" ? (
          "Butona basıp hata anında arayüzün nasıl davrandığını gör."
        ) : status === "stuck" ? (
          <div className="flex items-start gap-3">
            <Loader2 className="h-5 w-5 animate-spin text-rose-300 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="font-semibold text-rose-200">
                Yükleniyor... (SONSUZA KADAR DÖNÜYOR!)
              </div>
              <p className="opacity-90">
                Sunucu 500 döndü ve kod patladı; ancak <code>setLoading(false)</code>{" "}
                satırı <code>finally</code> bloğunda olmadığı için hiç çalışmadı.
                Kullanıcı ekranın donduğunu sanıp siteyi terk eder!
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-300 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="font-semibold text-emerald-200">
                ✓ Loading Durdu & Temiz Hata Mesajı Gösterildi
              </div>
              <p className="opacity-90">
                <code>catch</code> bloğu hatayı yakalayıp kullanıcıya &quot;Sunucu geçici
                olarak yanıt veremiyor, tekrar dene&quot; dedi; <code>finally</code>{" "}
                bloğu ise loading ikonunu her koşulda kapattı.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 7. LOCAL vs VERCEL DEPLOY ENV BRIDGE (L1-02)
 * ============================================================================ */
export function EnvDeployBridgePlayground() {
  const [vercelEnvAdded, setVercelEnvAdded] = useState(false);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Local */}
        <div className="rounded-xl border border-emerald-400/30 bg-[#111B30] p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
              <Laptop className="h-4 w-4" />
              Senin Bilgisayarın (Localhost)
            </span>
            <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] text-emerald-200">
              200 OK
            </span>
          </div>
          <div className="rounded-lg bg-[#080E1C] p-2.5 font-mono text-[11px] text-slate-300 space-y-1">
            <div>.env.local dosyası: <span className="text-emerald-300">MEVCUT</span></div>
            <div>DATABASE_URL: <span className="text-emerald-300">Tanımlı ✓</span></div>
            <div className="text-slate-500 text-[10px]">
              (.gitignore yüzünden GitHub&apos;a GİTMEZ)
            </div>
          </div>
        </div>

        {/* Vercel */}
        <div
          className={`rounded-xl border p-4 space-y-2.5 transition-colors ${
            vercelEnvAdded
              ? "border-emerald-400/40 bg-emerald-500/8"
              : "border-rose-400/50 bg-rose-500/8"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-200">
              <Cloud className="h-4 w-4" />
              Vercel Canlı Sunucu
            </span>
            <span
              className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold ${
                vercelEnvAdded
                  ? "bg-emerald-500/20 text-emerald-200"
                  : "bg-rose-500/20 text-rose-200"
              }`}
            >
              {vercelEnvAdded ? "200 OK" : "500 CRASH"}
            </span>
          </div>
          <div className="rounded-lg bg-[#080E1C] p-2.5 font-mono text-[11px] space-y-1">
            <div className="text-slate-300">
              Vercel Env Paneli:{" "}
              {vercelEnvAdded ? (
                <span className="text-emerald-300">DATABASE_URL Eklendi ✓</span>
              ) : (
                <span className="text-rose-300">BOŞ! (undefined)</span>
              )}
            </div>
            <div className="text-[10px] text-slate-400">
              {vercelEnvAdded
                ? "Canlı sunucu veritabanına başarıyla bağlandı."
                : "Hata: process.env.DATABASE_URL is undefined"}
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setVercelEnvAdded((prev) => !prev)}
        className="inline-flex items-center gap-2 rounded-xl border border-sky-400/40 bg-sky-500/15 px-4 py-2 text-xs font-semibold text-sky-100 hover:bg-sky-500/25 cursor-pointer"
      >
        {vercelEnvAdded
          ? "Vercel Env Değişkenini Sil (Hatayı Tekrar Gör)"
          : "Vercel Settings → Environment Variables'a DATABASE_URL Ekle"}
      </button>
    </div>
  );
}

/* ============================================================================
 * 8. RLS POLICY FILTER (L2-01)
 * ============================================================================ */
type RlsPolicyMode = "disabled" | "using-true" | "owner-only";

const SAMPLE_ROWS = [
  { id: 1, owner: "user_1 (Sen)", title: "Q4 Ürün Planı" },
  { id: 2, owner: "user_2 (Zeynep)", title: "Maaş & Kart Bilgileri" },
  { id: 3, owner: "user_1 (Sen)", title: "Toplantı Özeti" },
  { id: 4, owner: "user_3 (Mert)", title: "Özel Sağlık Raporu" },
];

export function RlsPolicyFilterPlayground() {
  const [mode, setMode] = useState<RlsPolicyMode>("using-true");

  const visibleRows =
    mode === "owner-only"
      ? SAMPLE_ROWS.filter((r) => r.owner.startsWith("user_1"))
      : SAMPLE_ROWS;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "disabled", label: "1. RLS Kapalı" },
            { id: "using-true", label: "2. USING (true) — AI Tuzağı!" },
            { id: "owner-only", label: "3. USING (auth.uid() = user_id)" },
          ] as const
        ).map((btn) => (
          <button
            key={btn.id}
            type="button"
            onClick={() => setMode(btn.id)}
            className={`rounded-xl border px-3.5 py-2 text-xs font-semibold cursor-pointer transition-colors ${
              mode === btn.id
                ? btn.id === "owner-only"
                  ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-200"
                  : "border-rose-400/50 bg-rose-500/15 text-rose-200"
                : "border-slate-400/15 bg-[#0D1528] text-slate-300"
            }`}
          >
            {btn.label}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-slate-400/15 bg-[#090F1E] overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-400/10 bg-[#0F182D] px-4 py-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-mono text-slate-300">
            <Database className="h-3.5 w-3.5 text-sky-300" />
            SELECT * FROM notes (İstek Sahibi: user_1)
          </span>
          <span
            className={`font-mono text-[11px] font-bold ${
              mode === "owner-only" ? "text-emerald-300" : "text-rose-300"
            }`}
          >
            Dönen Satır: {visibleRows.length} / 4
          </span>
        </div>

        <div className="divide-y divide-slate-400/10 font-mono text-xs">
          {visibleRows.map((row) => {
            const isForeign = !row.owner.startsWith("user_1");
            return (
              <div
                key={row.id}
                className={`flex items-center justify-between px-4 py-2.5 ${
                  isForeign ? "bg-rose-500/10 text-rose-200" : "text-slate-200"
                }`}
              >
                <span>
                  #{row.id} • {row.title}
                </span>
                <span className="text-[11px]">
                  {row.owner} {isForeign ? "🚨 SIZINTI" : "✓"}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 9. IDOR URL SLIDER (L2-02)
 * ============================================================================ */
export function IdorUrlSliderPlayground() {
  const [invoiceId, setInvoiceId] = useState<1042 | 1043>(1042);
  const [ownershipCheck, setOwnershipCheck] = useState(false);

  const isForeign = invoiceId === 1043;
  const isLeaked = isForeign && !ownershipCheck;
  const isBlocked = isForeign && ownershipCheck;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-400/15 bg-[#0D1528] p-3.5">
        <div className="font-mono text-xs text-sky-200">
          GET /api/invoices/
          <span className="rounded bg-amber-500/20 px-1.5 py-0.5 font-bold text-amber-200">
            {invoiceId}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setOwnershipCheck((p) => !p)}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
            ownershipCheck
              ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-200"
              : "border-rose-400/45 bg-rose-500/15 text-rose-200"
          }`}
        >
          <Lock className="h-3.5 w-3.5" />
          Sahiplik Kontrolü: {ownershipCheck ? "AÇIK (AND user_id = me)" : "KAPALI (IDOR Açığı)"}
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setInvoiceId(1042)}
          className={`rounded-xl border px-3.5 py-2 text-xs font-semibold cursor-pointer ${
            invoiceId === 1042
              ? "border-sky-400/50 bg-sky-500/15 text-sky-100"
              : "border-slate-400/15 bg-[#0D1528] text-slate-300"
          }`}
        >
          Kendi Faturam (#1042)
        </button>
        <button
          type="button"
          onClick={() => setInvoiceId(1043)}
          className={`rounded-xl border px-3.5 py-2 text-xs font-semibold cursor-pointer ${
            invoiceId === 1043
              ? "border-amber-400/50 bg-amber-500/15 text-amber-100"
              : "border-slate-400/15 bg-[#0D1528] text-slate-300"
          }`}
        >
          URL&apos;deki ID&apos;yi 1 Artır → #1043 (Başkasının Faturası)
        </button>
      </div>

      <div
        className={`rounded-xl border p-4 text-xs ${
          isLeaked
            ? "border-rose-400/50 bg-rose-500/12 text-rose-100"
            : isBlocked
            ? "border-emerald-400/50 bg-emerald-500/12 text-emerald-100"
            : "border-sky-400/35 bg-sky-500/10 text-sky-100"
        }`}
      >
        {isLeaked ? (
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="h-4 w-4 text-rose-300 shrink-0 mt-0.5" />
            <div>
              <strong>200 OK — IDOR SIZINTISI!</strong> URL&apos;deki tek bir rakamı
              değiştirerek başka müşterinin (Ayşe Yılmaz) TC kimlik ve fatura adresini
              okudun.
            </div>
          </div>
        ) : isBlocked ? (
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="h-4 w-4 text-emerald-300 shrink-0 mt-0.5" />
            <div>
              <strong>403 Forbidden — IDOR Engellendi!</strong> Sunucu{" "}
              <code>invoice.userId !== session.userId</code> olduğunu görüp erişimi kesti.
            </div>
          </div>
        ) : (
          <div>
            <strong>200 OK:</strong> Kendi faturan (#1042) güvenle görüntülendi. Şimdi
            ID&apos;yi #1043 yaparak IDOR açığını test et.
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 10. N+1 QUERY METER (L3-01)
 * ============================================================================ */
export function NPlusOneMeterPlayground() {
  const [userCount, setUserCount] = useState<10 | 100 | 500>(100);
  const [useJoinIndex, setUseJoinIndex] = useState(false);

  const queryCount = useJoinIndex ? 1 : userCount + 1;
  const latencyMs = useJoinIndex ? 14 + Math.round(userCount * 0.04) : userCount * 8 + 45;
  const isCollapsed = !useJoinIndex && userCount >= 100;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-400/15 bg-[#0D1528] p-3.5">
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-300">Kayıt Sayısı:</span>
          {([10, 100, 500] as const).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setUserCount(n)}
              className={`rounded-lg border px-2.5 py-1 font-mono text-xs cursor-pointer ${
                userCount === n
                  ? "border-sky-400/50 bg-sky-500/20 text-sky-100"
                  : "border-slate-400/15 bg-[#080E1C] text-slate-400"
              }`}
            >
              {n} Kullanıcı
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setUseJoinIndex((p) => !p)}
          className={`rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
            useJoinIndex
              ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-200"
              : "border-rose-400/45 bg-rose-500/15 text-rose-200"
          }`}
        >
          {useJoinIndex ? "Tek JOIN + B-Tree Index (Hızlı)" : "Döngü İçi N+1 Sorgu (Yavaş)"}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div
          className={`rounded-xl border p-4 ${
            isCollapsed
              ? "border-rose-400/50 bg-rose-500/10"
              : "border-emerald-400/35 bg-emerald-500/8"
          }`}
        >
          <div className="text-[11px] text-slate-400">Veritabanına Giden Sorgu</div>
          <div
            className={`mt-1 font-mono text-2xl font-bold ${
              isCollapsed ? "text-rose-300" : "text-emerald-300"
            }`}
          >
            {queryCount} SQL Sorgusu
          </div>
        </div>

        <div
          className={`rounded-xl border p-4 ${
            isCollapsed
              ? "border-rose-400/50 bg-rose-500/10"
              : "border-emerald-400/35 bg-emerald-500/8"
          }`}
        >
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Sayfa Yanıt Süresi</span>
            <Gauge className="h-3.5 w-3.5" />
          </div>
          <div
            className={`mt-1 font-mono text-2xl font-bold ${
              isCollapsed ? "text-rose-300" : "text-emerald-300"
            }`}
          >
            {latencyMs} ms {isCollapsed ? "(KİLİTLENDİ!)" : "(ANINDA)"}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 11. RACE CONDITION DUEL (L3-02)
 * ============================================================================ */
export function RaceConditionDuelPlayground() {
  const [atomicLock, setAtomicLock] = useState(false);
  const [fired, setFired] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-400/15 bg-[#0D1528] p-3.5">
        <span className="text-xs text-slate-300">
          Kupon: <strong className="font-mono text-amber-200">INDIRIM500</strong> (Sadece 1 Kez Kullanılabilir)
        </span>
        <button
          type="button"
          onClick={() => {
            setAtomicLock((p) => !p);
            setFired(true);
          }}
          className={`rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
            atomicLock
              ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-200"
              : "border-rose-400/45 bg-rose-500/15 text-rose-200"
          }`}
        >
          {atomicLock
            ? "Atomik Kilit: AÇIK (FOR UPDATE / Atomic UPDATE)"
            : "Atomik Kilit: KAPALI (Önce SELECT, Sonra UPDATE)"}
        </button>
      </div>

      <button
        type="button"
        onClick={() => setFired(true)}
        className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-300 cursor-pointer"
      >
        <Zap className="h-3.5 w-3.5" />
        Aynı Milisaniyede 2 Paralel İstek Gönder!
      </button>

      {fired && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/10 p-3.5">
            <div className="font-mono font-bold text-emerald-200">
              İstek #1 (t = 0.001ms) → 200 OK
            </div>
            <p className="mt-1 text-slate-200">
              Kuponu kullandı, ₺500 indirim uygulandı.
            </p>
          </div>

          <div
            className={`rounded-xl border p-3.5 ${
              atomicLock
                ? "border-emerald-400/35 bg-emerald-500/10"
                : "border-rose-400/55 bg-rose-500/12"
            }`}
          >
            {atomicLock ? (
              <>
                <div className="font-mono font-bold text-emerald-200 flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4" />
                  İstek #2 (t = 0.002ms) → 409 Conflict
                </div>
                <p className="mt-1 text-slate-200">
                  Atomik kilit sayesinde İstek #1 bitmeden satırı alamadı ve &quot;Kupon zaten
                  kullanıldı&quot; diyerek reddedildi!
                </p>
              </>
            ) : (
              <>
                <div className="font-mono font-bold text-rose-200 flex items-center gap-1.5">
                  <AlertTriangle className="h-4 w-4" />
                  İstek #2 (t = 0.002ms) → 200 OK (ÇİFTE KULLANIM!)
                </div>
                <p className="mt-1 text-rose-100">
                  İstek #1 henüz UPDATE yapmadan İstek #2 de <code>used = false</code> okudu
                  ve tek kullanımlık kupon 2 kez (₺1.000 zarar!) kullanıldı.
                </p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

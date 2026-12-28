"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Monitor,
  Server,
  Database,
  ShieldAlert,
  ShieldCheck,
  Send,
  KeyRound,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Terminal,
  Network,
  FileCode2,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  UserCheck,
} from "lucide-react";
import type { VisualPlaygroundType } from "@/types/lesson";
import {
  AsyncLoadingTrapPlayground,
  EnvDeployBridgePlayground,
  IdorUrlSliderPlayground,
  NPlusOneMeterPlayground,
  RaceConditionDuelPlayground,
  RlsPolicyFilterPlayground,
} from "./AdvancedVisualWidgets";
import {
  AiHallucinationRadarPlayground,
  BrowserStorageVaultPlayground,
  CacheHitMissPlayground,
  DbRelationJoinPlayground,
  GitTimeMachinePlayground,
  PasswordHashViewerPlayground,
  PromptInjectionSandboxPlayground,
  RateLimitBurstPlayground,
  SqlInjectionLabPlayground,
} from "./ExtendedVisualWidgets";

interface InteractiveVisualWidgetProps {
  type: VisualPlaygroundType;
}

export function InteractiveVisualWidget({ type }: InteractiveVisualWidgetProps) {
  switch (type) {
    case "client-server-restaurant":
      return <ClientServerRestaurantPlayground />;
    case "api-json-postman":
      return <ApiJsonPostmanPlayground />;
    case "f12-xray":
      return <F12XrayPlayground />;
    case "env-vault":
      return <EnvVaultPlayground />;
    case "auth-vs-rls":
      return <AuthVsRlsPlayground />;
    case "async-loading-trap":
      return <AsyncLoadingTrapPlayground />;
    case "env-deploy-bridge":
      return <EnvDeployBridgePlayground />;
    case "rls-policy-filter":
      return <RlsPolicyFilterPlayground />;
    case "idor-url-slider":
      return <IdorUrlSliderPlayground />;
    case "n-plus-one-meter":
      return <NPlusOneMeterPlayground />;
    case "race-condition-duel":
      return <RaceConditionDuelPlayground />;
    case "ai-hallucination-radar":
      return <AiHallucinationRadarPlayground />;
    case "prompt-injection-sandbox":
      return <PromptInjectionSandboxPlayground />;
    case "browser-storage-vault":
      return <BrowserStorageVaultPlayground />;
    case "rate-limit-burst":
      return <RateLimitBurstPlayground />;
    case "db-relation-join":
      return <DbRelationJoinPlayground />;
    case "sql-injection-lab":
      return <SqlInjectionLabPlayground />;
    case "password-hash-viewer":
      return <PasswordHashViewerPlayground />;
    case "git-time-machine":
      return <GitTimeMachinePlayground />;
    case "cache-hit-miss":
      return <CacheHitMissPlayground />;
  }
}

/* ============================================================================
 * 1. CLIENT vs SERVER RESTAURANT PLAYGROUND
 * ============================================================================ */
function ClientServerRestaurantPlayground() {
  const [serverSecure, setServerSecure] = useState(false);
  const [clientPrice, setClientPrice] = useState<450 | 1>(450);
  const [lastResult, setLastResult] = useState<{
    status: "idle" | "ok" | "hacked" | "blocked";
    charged: number;
    message: string;
    packetText: string;
  }>({
    status: "idle",
    charged: 450,
    message: "Bir aksiyon seçerek tarayıcıdan sunucuya istek gönder.",
    packetText: '{ productId: "pro-plan", price: 450 }',
  });

  const sendOrder = (tamperedPrice: 450 | 1, secureMode: boolean) => {
    setClientPrice(tamperedPrice);
    const packet = secureMode
      ? '{ productId: "pro-plan" }'
      : `{ productId: "pro-plan", price: ${tamperedPrice} }`;

    if (tamperedPrice === 450) {
      setLastResult({
        status: "ok",
        charged: 450,
        packetText: packet,
        message:
          "Normal sipariş: Sunucu ₺450 çekti ve siparişi onayladı (200 OK).",
      });
      return;
    }

    if (!secureMode) {
      setLastResult({
        status: "hacked",
        charged: 1,
        packetText: packet,
        message:
          "SİSTEM HACKLENDİ! AI'ın yazdığı sunucu tarayıcıdan gelen price: 1 verisine inandı ve ₺450'lik ürünü ₺1'e sattı.",
      });
    } else {
      setLastResult({
        status: "blocked",
        charged: 450,
        packetText: packet,
        message:
          "SALDIRI ENGELLENDİ! Sunucu tarayıcıdaki fiyatı görmezden geldi, gerçek fiyatı (₺450) veritabanından kendisi okudu.",
      });
    }
  };

  const toggleSecurity = (nextSecure: boolean) => {
    setServerSecure(nextSecure);
    if (lastResult.status !== "idle") {
      sendOrder(clientPrice, nextSecure);
    }
  };

  return (
    <div className="space-y-4">
      {/* Mode Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-400/15 bg-[#0D1528] p-3">
        <div className="text-xs text-slate-300">
          <span className="font-semibold text-slate-100">Sunucu Modu:</span>{" "}
          {serverSecure
            ? "Güvenli (Fiyatı Veritabanından Okur)"
            : "Güvensiz AI Kodu (Tarayıcıya Güvenir)"}
        </div>
        <div className="flex items-center gap-1.5 rounded-lg bg-[#090F1E] p-1 border border-slate-400/15">
          <button
            type="button"
            onClick={() => toggleSecurity(false)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              !serverSecure
                ? "bg-rose-500/20 text-rose-200 border border-rose-400/40"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Güvensiz AI Kodu
          </button>
          <button
            type="button"
            onClick={() => toggleSecurity(true)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              serverSecure
                ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/40"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Güvenli Sunucu
          </button>
        </div>
      </div>

      {/* 3-Station Visual Diagram */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-stretch">
        {/* Station 1: Browser */}
        <div
          className={`rounded-xl border p-4 transition-colors ${
            clientPrice === 1
              ? "border-amber-400/45 bg-amber-500/8"
              : "border-sky-400/25 bg-[#111B30]"
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-300">
              <Monitor className="h-4 w-4" />
              Tarayıcı (Masa)
            </span>
            <span className="rounded bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] text-amber-200">
              AÇIK ALAN
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mb-3">
            Kullanıcı buradaki her şeyi F12 ile değiştirebilir.
          </p>
          <div className="rounded-lg border border-slate-400/15 bg-[#090F1E] p-2.5 font-mono text-[11px]">
            <div className="text-slate-400">Ekrandaki Ürün: Pro Plan</div>
            <div className="mt-1 flex items-center justify-between">
              <span className="text-slate-400">Gönderilen Fiyat:</span>
              <span
                className={
                  clientPrice === 1
                    ? "font-bold text-amber-300"
                    : "font-semibold text-slate-100"
                }
              >
                ₺{clientPrice}
              </span>
            </div>
          </div>
        </div>

        {/* Station 2: Server */}
        <div
          className={`rounded-xl border p-4 transition-colors ${
            lastResult.status === "hacked"
              ? "border-rose-400/60 bg-rose-500/10"
              : lastResult.status === "blocked"
              ? "border-emerald-400/60 bg-emerald-500/10"
              : "border-indigo-400/25 bg-[#111B30]"
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-300">
              <Server className="h-4 w-4" />
              Sunucu (Mutfak)
            </span>
            <span className="rounded bg-indigo-500/15 px-1.5 py-0.5 font-mono text-[10px] text-indigo-200">
              GİZLİ KASA
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mb-3">
            {serverSecure
              ? "Tarayıcıdan gelen fiyatı reddeder, kilerden kontrol eder."
              : "Tarayıcıdan gelen price alanını direkt kabul ediyor!"}
          </p>
          <div className="rounded-lg border border-slate-400/15 bg-[#090F1E] p-2.5 font-mono text-[11px] text-slate-300">
            <div className="text-[10px] text-slate-500 mb-1">Gelen Paket:</div>
            <div className="break-all text-sky-200">{lastResult.packetText}</div>
          </div>
        </div>

        {/* Station 3: Database */}
        <div className="rounded-xl border border-emerald-400/25 bg-[#111B30] p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
              <Database className="h-4 w-4" />
              Veritabanı (Kiler)
            </span>
            <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] text-emerald-200">
              TEK GERÇEK
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mb-3">
            Kullanıcı buraya doğrudan dokunamaz.
          </p>
          <div className="rounded-lg border border-slate-400/15 bg-[#090F1E] p-2.5 font-mono text-[11px]">
            <div className="text-slate-400">products.pro-plan</div>
            <div className="mt-1 flex items-center justify-between">
              <span className="text-slate-400">Gerçek Fiyat:</span>
              <span className="font-bold text-emerald-300">₺450</span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => sendOrder(450, serverSecure)}
          className="inline-flex items-center gap-2 rounded-xl border border-sky-400/35 bg-sky-500/15 px-4 py-2.5 text-xs font-semibold text-sky-100 hover:bg-sky-500/25 transition-colors cursor-pointer"
        >
          <Send className="h-3.5 w-3.5" />
          1. Normal Sipariş Ver (₺450)
        </button>

        <button
          type="button"
          onClick={() => sendOrder(1, serverSecure)}
          className="inline-flex items-center gap-2 rounded-xl border border-amber-400/45 bg-amber-500/15 px-4 py-2.5 text-xs font-semibold text-amber-100 hover:bg-amber-500/25 transition-colors cursor-pointer"
        >
          <AlertTriangle className="h-3.5 w-3.5" />
          2. F12 ile Fiyatı ₺1 Yap & Gönder (Hack Dene)
        </button>
      </div>

      {/* Live Result Banner */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${lastResult.status}-${lastResult.charged}-${serverSecure}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          className={`flex items-start gap-3 rounded-xl border p-3.5 text-xs ${
            lastResult.status === "hacked"
              ? "border-rose-400/45 bg-rose-500/12 text-rose-100"
              : lastResult.status === "blocked"
              ? "border-emerald-400/45 bg-emerald-500/12 text-emerald-100"
              : lastResult.status === "ok"
              ? "border-sky-400/35 bg-sky-500/10 text-sky-100"
              : "border-slate-400/15 bg-[#0D1528] text-slate-300"
          }`}
        >
          {lastResult.status === "hacked" ? (
            <ShieldAlert className="h-4 w-4 text-rose-300 shrink-0 mt-0.5" />
          ) : lastResult.status === "blocked" || lastResult.status === "ok" ? (
            <ShieldCheck className="h-4 w-4 text-emerald-300 shrink-0 mt-0.5" />
          ) : (
            <Sparkles className="h-4 w-4 text-sky-300 shrink-0 mt-0.5" />
          )}
          <div className="space-y-1">
            <div className="font-semibold">
              {lastResult.status === "idle"
                ? "Deney Hazır"
                : `Kasadan Çekilen Tutar: ₺${lastResult.charged}`}
            </div>
            <p className="leading-relaxed opacity-90">{lastResult.message}</p>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ============================================================================
 * 2. API & JSON POSTMAN PLAYGROUND
 * ============================================================================ */
type ApiPresetId = "get-products" | "post-order" | "typo-404" | "delete-admin";

const API_PRESETS: {
  id: ApiPresetId;
  method: "GET" | "POST" | "DELETE";
  path: string;
  label: string;
  requiresAuth: boolean;
  requiresAdmin?: boolean;
  isTypo?: boolean;
  requestBody?: string;
}[] = [
  {
    id: "get-products",
    method: "GET",
    path: "/api/products",
    label: "Ürünleri Listele",
    requiresAuth: false,
  },
  {
    id: "post-order",
    method: "POST",
    path: "/api/orders",
    label: "Sipariş Oluştur",
    requiresAuth: true,
    requestBody: '{\n  "productId": "coffee-1",\n  "quantity": 2\n}',
  },
  {
    id: "typo-404",
    method: "POST",
    path: "/api/ordres",
    label: "Yanlış Adres (Yazım Hatası)",
    requiresAuth: true,
    isTypo: true,
    requestBody: '{\n  "productId": "coffee-1"\n}',
  },
  {
    id: "delete-admin",
    method: "DELETE",
    path: "/api/users/42",
    label: "Kullanıcı Sil (Sadece Admin)",
    requiresAuth: true,
    requiresAdmin: true,
  },
];

function ApiJsonPostmanPlayground() {
  const [selectedId, setSelectedId] = useState<ApiPresetId>("post-order");
  const [hasToken, setHasToken] = useState(false);
  const [sentCount, setSentCount] = useState(0);

  const preset = API_PRESETS.find((p) => p.id === selectedId) ?? API_PRESETS[0];

  const computeResponse = () => {
    if (preset.isTypo) {
      return {
        status: 404,
        statusText: "Not Found",
        tone: "amber" as const,
        explanation:
          "Böyle bir kapı yok! AI `/api/orders` yerine `/api/ordres` yazmış. Sunucuda bu adres tanımlı değil.",
        body: '{\n  "error": "Route /api/ordres bulunamadı"\n}',
      };
    }
    if (preset.requiresAuth && !hasToken) {
      return {
        status: 401,
        statusText: "Unauthorized",
        tone: "rose" as const,
        explanation:
          "Kimlik kartın (Token) yok! Sunucu kimin istek attığını bilmediği için kapıdan geri çevirdi.",
        body: '{\n  "error": "Giriş yapmalısınız (Authorization header eksik)"\n}',
      };
    }
    if (preset.requiresAdmin && hasToken) {
      return {
        status: 403,
        statusText: "Forbidden",
        tone: "rose" as const,
        explanation:
          "Giriş yapmışsın (401 değil) AMA yetkin yetmiyor! Standart kullanıcı başkasının hesabını silemez.",
        body: '{\n  "error": "Bu işlem için Admin yetkisi gerekir"\n}',
      };
    }
    if (preset.method === "POST") {
      return {
        status: 201,
        statusText: "Created",
        tone: "emerald" as const,
        explanation:
          "Harika! Kimlik doğrulandı ve yeni sipariş veritabanına başarıyla kaydedildi.",
        body: '{\n  "orderId": "ord_9842",\n  "status": "confirmed",\n  "total": 180\n}',
      };
    }
    return {
      status: 200,
      statusText: "OK",
      tone: "emerald" as const,
      explanation:
        "Başarılı! Ürün listesi herkese açık olduğu için kimlik kartı olmasa bile JSON olarak döndü.",
      body: '{\n  "items": [\n    { "id": "coffee-1", "name": "Filtre Kahve", "price": 90 }\n  ]\n}',
    };
  };

  const response = computeResponse();

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        <div className="lg:col-span-8 flex flex-wrap gap-2">
          {API_PRESETS.map((item) => {
            const active = item.id === selectedId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedId(item.id);
                  setSentCount((c) => c + 1);
                }}
                className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "border-sky-400/55 bg-sky-500/15 text-sky-100"
                    : "border-slate-400/15 bg-[#0D1528] text-slate-300 hover:border-slate-400/35"
                }`}
              >
                <span className="font-mono text-[10px] font-bold text-sky-300">
                  {item.method}
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-4 flex items-center justify-end">
          <button
            type="button"
            onClick={() => {
              setHasToken((prev) => !prev);
              setSentCount((c) => c + 1);
            }}
            className={`w-full lg:w-auto inline-flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              hasToken
                ? "border-emerald-400/45 bg-emerald-500/15 text-emerald-200"
                : "border-slate-400/20 bg-[#0D1528] text-slate-300 hover:border-slate-400/40"
            }`}
          >
            <KeyRound className="h-3.5 w-3.5" />
            Kimlik Kartı (Token): {hasToken ? "TAKILI" : "YOK"}
          </button>
        </div>
      </div>

      {/* Request -> Response Split */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Request Box */}
        <div className="rounded-xl border border-slate-400/15 bg-[#0A1020] p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              1. Giden İstek (Request)
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-sky-300">
              {preset.method} {preset.path}
              <ArrowRight className="h-3 w-3" />
            </span>
          </div>
          <div className="rounded-lg border border-slate-400/10 bg-[#070C18] p-3 font-mono text-[11px] space-y-1.5 text-slate-300">
            <div>
              <span className="text-slate-500">Authorization: </span>
              {hasToken ? (
                <span className="text-emerald-300">Bearer user_token_9f2a</span>
              ) : (
                <span className="text-rose-300">(yok)</span>
              )}
            </div>
            {preset.requestBody && (
              <pre className="pt-2 border-t border-slate-400/10 text-sky-200 whitespace-pre-wrap">
                {preset.requestBody}
              </pre>
            )}
          </div>
        </div>

        {/* Response Box */}
        <motion.div
          key={`${selectedId}-${hasToken}-${sentCount}`}
          initial={{ opacity: 0.65, scale: 0.99 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`rounded-xl border p-4 ${
            response.tone === "emerald"
              ? "border-emerald-400/40 bg-emerald-500/8"
              : response.tone === "amber"
              ? "border-amber-400/40 bg-amber-500/8"
              : "border-rose-400/40 bg-rose-500/8"
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
              2. Sunucu Yanıtı (Response)
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-xs font-bold ${
                response.tone === "emerald"
                  ? "bg-emerald-500/20 text-emerald-200"
                  : response.tone === "amber"
                  ? "bg-amber-500/20 text-amber-200"
                  : "bg-rose-500/20 text-rose-200"
              }`}
            >
              {response.tone === "emerald" ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <AlertTriangle className="h-3.5 w-3.5" />
              )}
              {response.status} {response.statusText}
            </span>
          </div>

          <pre className="rounded-lg border border-slate-400/15 bg-[#070C18] p-3 font-mono text-[11px] text-slate-200 whitespace-pre-wrap">
            {response.body}
          </pre>

          <p className="mt-2.5 text-xs leading-relaxed text-slate-200">
            {response.explanation}
          </p>
        </motion.div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. F12 DEVTOOLS X-RAY PLAYGROUND (L0-03)
 * ============================================================================ */
type XrayTab = "console" | "network" | "sources";

function F12XrayPlayground() {
  const [clickedSave, setClickedSave] = useState(false);
  const [activeTab, setActiveTab] = useState<XrayTab>("network");
  const [visitedTabs, setVisitedTabs] = useState<XrayTab[]>(["network"]);

  const openTab = (tab: XrayTab) => {
    setActiveTab(tab);
    if (!visitedTabs.includes(tab)) {
      setVisitedTabs((prev) => [...prev, tab]);
    }
  };

  return (
    <div className="space-y-4">
      {/* Mini Broken App Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-400/15 bg-[#0D1528] p-4">
        <div>
          <div className="text-xs font-semibold text-slate-100">
            Sahte Uygulama: Profil Ayarları
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {clickedSave
              ? "Butona bastın ama ekranda HİÇBİR ŞEY olmadı! Şimdi aşağıdaki F12 röntgenini incele."
              : "Önce 'Kaydet' butonuna bas, sonra F12 sekmelerinde gizli ipuçlarını bul."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setClickedSave(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-sky-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-300 transition-colors cursor-pointer"
        >
          <Send className="h-3.5 w-3.5" />
          {clickedSave ? "Tekrar Kaydet" : "Profili Kaydet"}
        </button>
      </div>

      {/* Simulated F12 Panel */}
      <div className="rounded-xl border border-slate-400/20 bg-[#080E1C] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-400/15 bg-[#0E172B] px-3 py-2">
          <div className="flex items-center gap-1">
            {(
              [
                { id: "network", label: "Network (Ağ)", icon: Network },
                { id: "console", label: "Console (Hatalar)", icon: Terminal },
                { id: "sources", label: "Sources (İnen Kod)", icon: FileCode2 },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => openTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-sky-500/15 text-sky-200 border border-sky-400/40"
                      : "text-slate-400 hover:text-slate-200 border border-transparent"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
          <span className="font-mono text-[10px] text-emerald-300">
            İncelenen Sekme: {visitedTabs.length}/3
          </span>
        </div>

        <div className="p-4 font-mono text-xs min-h-[148px]">
          {!clickedSave ? (
            <div className="flex h-28 items-center justify-center text-slate-500">
              Henüz aksiyon yok — yukarıdaki &quot;Profili Kaydet&quot; butonuna bas.
            </div>
          ) : activeTab === "network" ? (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between rounded-lg border border-rose-400/40 bg-rose-500/12 px-3 py-2 text-rose-200">
                <span>POST /api/profle</span>
                <span className="font-bold">404 Not Found</span>
              </div>
              <p className="font-sans text-xs text-slate-300 leading-relaxed">
                <strong className="text-sky-200">Ne gördün?</strong> Ekranda hiçbir
                hata çıkmadı ama Network sekmesi sırrı anında ele verdi: AI{" "}
                <code className="text-rose-300">/api/profile</code> yerine{" "}
                <code className="text-rose-300">/api/profle</code> yazmış!
              </p>
            </div>
          ) : activeTab === "console" ? (
            <div className="space-y-2.5">
              <div className="rounded-lg border border-amber-400/40 bg-amber-500/10 px-3 py-2 text-amber-200">
                Uncaught (in promise) SyntaxError: Unexpected token &apos;&lt;&apos; in JSON
              </div>
              <p className="font-sans text-xs text-slate-300 leading-relaxed">
                <strong className="text-sky-200">Ne gördün?</strong> Sunucu 404
                HTML sayfası döndü ama kod bunu JSON sanıp okumaya çalışınca
                Console&apos;da sessizce patladı. Bu tek satırı AI&apos;a yapıştırmak
                100 kelimelik açıklamadan daha etkilidir.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="rounded-lg border border-rose-400/40 bg-rose-500/10 px-3 py-2 text-rose-200">
                const STRIPE_KEY = &quot;sk_live_51Nx9...GIZLI_ANAHTAR&quot;;
              </div>
              <p className="font-sans text-xs text-slate-300 leading-relaxed">
                <strong className="text-sky-200">Ne gördün?</strong> Sources
                sekmesi kullanıcının tarayıcısına inen tüm JavaScript kodunu
                gösterir. Eğer gizli bir anahtarı yanlışlıkla Frontend&apos;e
                koyarsan herkes buradan düz metin olarak okur!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. .ENV VAULT PLAYGROUND (L0-04)
 * ============================================================================ */
interface EnvItemState {
  id: string;
  baseName: string;
  valuePreview: string;
  isSecret: boolean;
  isPublicPrefix: boolean;
}

function EnvVaultPlayground() {
  const [items, setItems] = useState<EnvItemState[]>([
    {
      id: "openai",
      baseName: "OPENAI_API_KEY",
      valuePreview: "sk-live-9fA2...x8K4",
      isSecret: true,
      isPublicPrefix: true, // Başlangıçta kasıtlı hatalı!
    },
    {
      id: "db",
      baseName: "DATABASE_URL",
      valuePreview: "postgres://admin:sifre@db...",
      isSecret: true,
      isPublicPrefix: false,
    },
    {
      id: "site",
      baseName: "SITE_NAME",
      valuePreview: "QuickNote AI",
      isSecret: false,
      isPublicPrefix: true,
    },
  ]);

  const togglePrefix = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, isPublicPrefix: !item.isPublicPrefix }
          : item
      )
    );
  };

  const leakedSecrets = items.filter((i) => i.isSecret && i.isPublicPrefix);
  const publicItems = items.filter((i) => i.isPublicPrefix);
  const serverItems = items.filter((i) => !i.isPublicPrefix);

  return (
    <div className="space-y-4">
      {/* .env Editor */}
      <div className="rounded-xl border border-slate-400/15 bg-[#0A1020] p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs font-semibold text-slate-200">
            .env.local (Değişkenlere tıklayıp NEXT_PUBLIC_ önekini aç/kapat)
          </span>
          <span
            className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
              leakedSecrets.length > 0
                ? "bg-rose-500/20 text-rose-200"
                : "bg-emerald-500/20 text-emerald-200"
            }`}
          >
            {leakedSecrets.length > 0
              ? `🚨 ${leakedSecrets.length} Gizli Anahtar Sızıyor!`
              : "✓ Tüm Gizli Anahtarlar Güvende"}
          </span>
        </div>

        <div className="space-y-2">
          {items.map((item) => {
            const fullName = item.isPublicPrefix
              ? `NEXT_PUBLIC_${item.baseName}`
              : item.baseName;
            const isDanger = item.isSecret && item.isPublicPrefix;

            return (
              <div
                key={item.id}
                className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2.5 font-mono text-xs transition-colors ${
                  isDanger
                    ? "border-rose-400/50 bg-rose-500/10"
                    : "border-slate-400/15 bg-[#0F182D]"
                }`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className={isDanger ? "text-rose-200 font-bold" : "text-sky-200"}>
                    {fullName}
                  </span>
                  <span className="text-slate-500">=</span>
                  <span className="text-slate-300">&quot;{item.valuePreview}&quot;</span>
                </div>

                <button
                  type="button"
                  onClick={() => togglePrefix(item.id)}
                  className={`rounded-lg border px-2.5 py-1 font-sans text-[11px] font-semibold transition-colors cursor-pointer ${
                    item.isPublicPrefix
                      ? "border-amber-400/40 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25"
                      : "border-emerald-400/40 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25"
                  }`}
                >
                  {item.isPublicPrefix
                    ? "NEXT_PUBLIC_ Kaldır"
                    : "NEXT_PUBLIC_ Ekle"}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Live Split: Browser Bundle vs Server Vault */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div
          className={`rounded-xl border p-4 ${
            leakedSecrets.length > 0
              ? "border-rose-400/50 bg-rose-500/8"
              : "border-amber-400/25 bg-[#111B30]"
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-200">
              <Eye className="h-4 w-4" />
              Tarayıcıya İnen Paket (Herkes Görür)
            </span>
          </div>
          <div className="space-y-1.5 font-mono text-[11px]">
            {publicItems.length === 0 ? (
              <div className="text-slate-500">(Tarayıcıya gönderilen değişken yok)</div>
            ) : (
              publicItems.map((i) => (
                <div
                  key={i.id}
                  className={`rounded px-2 py-1 ${
                    i.isSecret
                      ? "bg-rose-500/20 text-rose-200 font-semibold"
                      : "bg-[#090F1E] text-slate-300"
                  }`}
                >
                  NEXT_PUBLIC_{i.baseName} {i.isSecret ? "← 🚨 ÇALINABİLİR!" : "← Sorunsuz"}
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xl border border-emerald-400/30 bg-[#111B30] p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
              <EyeOff className="h-4 w-4" />
              Sadece Sunucu Kasası (Gizli)
            </span>
          </div>
          <div className="space-y-1.5 font-mono text-[11px]">
            {serverItems.length === 0 ? (
              <div className="text-slate-500">(Sunucu kasasında değişken yok)</div>
            ) : (
              serverItems.map((i) => (
                <div
                  key={i.id}
                  className="rounded bg-emerald-500/12 px-2 py-1 text-emerald-200"
                >
                  {i.baseName} ← 🔒 Sadece API Route okur
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 5. AUTH vs RLS GATEKEEPER PLAYGROUND (L0-05)
 * ============================================================================ */
function AuthVsRlsPlayground() {
  const [rlsEnabled, setRlsEnabled] = useState(false);
  const [targetNote, setTargetNote] = useState<"ahmet" | "zeynep" | null>(null);

  const isLeaked = targetNote === "zeynep" && !rlsEnabled;
  const isBlocked = targetNote === "zeynep" && rlsEnabled;

  return (
    <div className="space-y-4">
      {/* Top Status & Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-400/15 bg-[#0D1528] p-3.5">
        <div className="inline-flex items-center gap-2 text-xs text-slate-200">
          <UserCheck className="h-4 w-4 text-sky-300" />
          Giriş Yapan Kullanıcı:{" "}
          <span className="rounded bg-sky-500/15 px-2 py-0.5 font-mono font-semibold text-sky-200">
            Ahmet (uid: user_1)
          </span>
        </div>

        <button
          type="button"
          onClick={() => setRlsEnabled((prev) => !prev)}
          className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
            rlsEnabled
              ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-200"
              : "border-rose-400/45 bg-rose-500/15 text-rose-200"
          }`}
        >
          {rlsEnabled ? (
            <>
              <Lock className="h-3.5 w-3.5" />
              RLS Satır Kilidi: AÇIK (auth.uid() = user_id)
            </>
          ) : (
            <>
              <Unlock className="h-3.5 w-3.5" />
              RLS Satır Kilidi: KAPALI (Sadece Giriş Kontrolü)
            </>
          )}
        </button>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => setTargetNote("ahmet")}
          className="inline-flex items-center gap-2 rounded-xl border border-sky-400/35 bg-sky-500/15 px-4 py-2.5 text-xs font-semibold text-sky-100 hover:bg-sky-500/25 transition-colors cursor-pointer"
        >
          1. Kendi Notumu Oku (user_1)
        </button>
        <button
          type="button"
          onClick={() => setTargetNote("zeynep")}
          className="inline-flex items-center gap-2 rounded-xl border border-amber-400/45 bg-amber-500/15 px-4 py-2.5 text-xs font-semibold text-amber-100 hover:bg-amber-500/25 transition-colors cursor-pointer"
        >
          2. Zeynep&apos;in Özel Notunu İste (user_2)
        </button>
      </div>

      {/* Result */}
      <div
        className={`rounded-xl border p-4 text-xs transition-colors ${
          isLeaked
            ? "border-rose-400/55 bg-rose-500/12 text-rose-100"
            : isBlocked
            ? "border-emerald-400/50 bg-emerald-500/12 text-emerald-100"
            : targetNote === "ahmet"
            ? "border-sky-400/40 bg-sky-500/10 text-sky-100"
            : "border-slate-400/15 bg-[#0A1020] text-slate-400"
        }`}
      >
        {!targetNote ? (
          "Yukarıdan bir sorgu seçerek veritabanının nasıl cevap verdiğini test et."
        ) : targetNote === "ahmet" ? (
          <div className="space-y-1">
            <div className="font-semibold text-sky-200">
              ✓ 200 OK — Kendi Notun Döndü
            </div>
            <div className="font-mono text-[11px] bg-[#070C18] rounded p-2 text-slate-200">
              {`{ id: 101, user_id: "user_1", text: "Ahmet'in alışveriş listesi" }`}
            </div>
          </div>
        ) : isLeaked ? (
          <div className="space-y-1.5">
            <div className="font-semibold text-rose-200">
              🚨 VERİ SIZINTISI! Ahmet, Zeynep&apos;in özel notunu okudu!
            </div>
            <div className="font-mono text-[11px] bg-[#070C18] rounded p-2 text-rose-200">
              {`{ id: 202, user_id: "user_2", text: "Zeynep'in maaş ve kredi kartı notu" }`}
            </div>
            <p className="opacity-90">
              Çünkü sadece &quot;Giriş yapmış mı?&quot; (Auth) kontrol edildi. Ahmet giriş
              yapmış olduğu için kapıdan geçti! Şimdi yukarıdan <strong>RLS Satır Kilidi</strong>ni aç ve tekrar dene.
            </p>
          </div>
        ) : (
          <div className="space-y-1.5">
            <div className="font-semibold text-emerald-200">
              🛡️ ENGELLENDİ! Veritabanı 0 satır döndü (`[]`)
            </div>
            <p className="opacity-90">
              RLS satır kilidi <code>auth.uid() (user_1) === user_id (user_2)</code>{" "}
              şartının tutmadığını gördü ve Zeynep&apos;in satırını tamamen gizledi.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

import type { CaseScenario } from "@/types/case";

export const CASE_03_INFINITE_LOADING_CORS: CaseScenario = {
  slug: "infinite-loading-cors",
  code: "INC-03",
  number: 3,
  title: "Sürekli Dönen Loading İkonu",
  tagline: "Kullanıcı butona basıyor, ekran sonsuza kadar dönüyor; arka planda CORS ve yakalanmayan hata sessizce patlıyor.",
  category: "Async & HTTP/CORS",
  treeDomainId: "client-network",
  difficulty: "Kolay",
  xpReward: 120,
  estimatedMinutes: 4,
  availability: "active",
  defaultDevToolsTab: "network",
  briefing: {
    context:
      "Frontend'i Vercel'de (app.taskflow.io), API sunucunu ise ayrı bir domain'de (api.taskflow.io) yayına aldın. Lokal bilgisayarda her şey çalışıyordu.",
    symptom:
      "Canlıda kullanıcı 'Raporu Yükle' butonuna basınca dönen loading ikonu hiç durmuyor. Ekranda hiçbir hata mesajı yok.",
    mission:
      "İsteği tetikle, F12 Network / Sources sekmesinde CORS bloğunu ve sonsuz loading sebebini yakala, mimariyi düzelt ve AI'a doğru görevi ver.",
  },
  miniApp: {
    appName: "TaskFlow Analytics",
    urlBar: "https://app.taskflow.io/reports",
    promptLabel: "Aylık performans raporu isteği",
    sampleInput: "Hedef API: POST https://api.taskflow.io/v1/reports (Cross-Origin istek)",
    actionButtonLabel: "Raporu Yükle",
    brokenOutput: {
      statusBadge: "Sonsuz Loading — UI kilitlendi (CORS Blok)",
      text: "⟳ Rapor yükleniyor... (hiç bitmiyor)",
      subtext:
        "Tarayıcı CORS preflight (OPTIONS) isteğini reddetti. Frontend'de try/catch/finally olmadığı için setLoading(false) asla çalışmadı.",
    },
    fixedOutput: {
      statusBadge: "200 OK — CORS izinli & Hata yönetimi güvenli",
      text: "• Aktif Kullanıcı: 1.248\n• Dönüşüm Oranı: %4.8",
      subtext:
        "API yalnızca https://app.taskflow.io origin'ine izin verdi ve frontend finally bloğu ile loading state'ini garanti altına aldı.",
    },
  },
  brokenFlow: {
    nodes: [
      {
        id: "browser",
        label: "Tarayıcı (app.taskflow.io)",
        sublabel: "ReportPanel.tsx (setLoading)",
        layer: "client",
        x: 18,
        y: 50,
        health: "warning",
        badge: "LOADING KİLİTLİ",
        inspector: {
          summary:
            "Tarayıcı farklı bir domain'e (api.taskflow.io) JSON POST atmadan önce güvenlik gereği OPTIONS (preflight) isteği gönderdi. İstek reddedilince Promise reject oldu ama try/catch/finally yazılmadığı için spinner sonsuza kadar kaldı.",
          environment: "Browser Runtime",
          notes: "fetch() ağ hatasında veya CORS reddi durumunda exception fırlatır.",
        },
      },
      {
        id: "cors-gate",
        label: "Tarayıcı CORS Kalkanı",
        sublabel: "Preflight OPTIONS Kontrolü",
        layer: "edge",
        x: 50,
        y: 50,
        health: "danger",
        badge: "CORS BLOCKED",
        inspector: {
          summary:
            "API yanıtında Access-Control-Allow-Origin: https://app.taskflow.io başlığı bulunamadığı için tarayıcı yanıtı JavaScript koduna teslim etmeden engelledi.",
          environment: "Same-Origin Policy",
          exposedData: ["Missing: Access-Control-Allow-Origin"],
        },
      },
      {
        id: "api-server",
        label: "Backend API",
        sublabel: "api.taskflow.io/v1/reports",
        layer: "server",
        x: 84,
        y: 50,
        health: "danger",
        badge: "CORS HEADER YOK",
        inspector: {
          summary:
            "Sunucu sadece localhost:3000 için test edilmişti; production frontend domain'i (app.taskflow.io) CORS izin listesine eklenmemiş.",
          environment: "API Server",
        },
      },
    ],
    edges: [
      {
        id: "e-b-c",
        from: "browser",
        to: "cors-gate",
        label: "OPTIONS /v1/reports (Preflight)",
        status: "danger",
        sequence: 1,
      },
      {
        id: "e-c-api",
        from: "cors-gate",
        to: "api-server",
        label: "403 / Header Eksik (Engellendi)",
        status: "danger",
        sequence: 2,
        dashed: true,
      },
    ],
  },
  fixedFlow: {
    nodes: [
      {
        id: "browser",
        label: "Tarayıcı (app.taskflow.io)",
        sublabel: "try / catch / finally",
        layer: "client",
        x: 18,
        y: 50,
        health: "secure",
        badge: "STATE GÜVENLİ",
        inspector: {
          summary:
            "Frontend artık res.ok kontrolü yapıyor ve finally bloğunda setLoading(false) çalıştırarak UI'ın asla donmamasını garanti ediyor.",
          environment: "Browser Runtime",
        },
      },
      {
        id: "cors-gate",
        label: "Tarayıcı CORS Kalkanı",
        sublabel: "Origin Eşleşti ✓",
        layer: "edge",
        x: 50,
        y: 50,
        health: "secure",
        badge: "ORIGIN ONAYLI",
        inspector: {
          summary:
            "Access-Control-Allow-Origin: https://app.taskflow.io başlığı doğrulandı, asıl POST isteği güvenle geçti.",
          environment: "Same-Origin Policy",
        },
      },
      {
        id: "api-server",
        label: "Backend API",
        sublabel: "api.taskflow.io/v1/reports",
        layer: "server",
        x: 84,
        y: 50,
        health: "secure",
        badge: "WHITELIST CORS",
        inspector: {
          summary:
            "Sunucu sadece güvenilen frontend domain'ine CORS izni veriyor (* wildcard yerine açık origin).",
          environment: "API Server",
        },
      },
    ],
    edges: [
      {
        id: "e-b-c-ok",
        from: "browser",
        to: "cors-gate",
        label: "OPTIONS 204 + POST /v1/reports",
        status: "secure",
        sequence: 1,
      },
      {
        id: "e-c-api-ok",
        from: "cors-gate",
        to: "api-server",
        label: "200 OK (Allow-Origin ✓)",
        status: "secure",
        sequence: 2,
      },
    ],
  },
  brokenDevTools: {
    network: [
      {
        id: "cors-req-1",
        method: "OPTIONS",
        url: "https://api.taskflow.io/v1/reports",
        domain: "api.taskflow.io",
        path: "/v1/reports",
        status: 403,
        statusText: "CORS Preflight Failed",
        durationMs: 38,
        size: "0 B",
        initiator: "ReportPanel.tsx:9",
        riskTag: "CORS",
        requestHeaders: [
          {
            key: "Origin",
            value: "https://app.taskflow.io",
            isEvidence: true,
            evidenceHint: "Farklı origin'den gelen istek için API'de CORS izni eksik!",
          },
          { key: "Access-Control-Request-Method", value: "POST" },
          { key: "Access-Control-Request-Headers", value: "content-type, authorization" },
        ],
        responseHeaders: [
          { key: "Content-Type", value: "application/json" },
          { key: "X-CORS-Note", value: "Access-Control-Allow-Origin header MISSING" },
        ],
        responseBody: "// Tarayıcı CORS politikası nedeniyle yanıt gövdesini engelledi.",
      },
    ],
    console: [
      {
        id: "cors-log-1",
        level: "error",
        timestamp: "19:36:12.044",
        source: "Browser Security",
        message:
          "Access to fetch at 'https://api.taskflow.io/v1/reports' from origin 'https://app.taskflow.io' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present.",
      },
      {
        id: "cors-log-2",
        level: "error",
        timestamp: "19:36:12.046",
        source: "ReportPanel.tsx:9",
        message: "Uncaught (in promise) TypeError: Failed to fetch — setLoading(false) hiç çalışmadı!",
      },
    ],
    sources: [
      {
        id: "src-cors-client",
        path: "src/components/ReportPanel.tsx",
        language: "tsx",
        runtimeBadge: "Client Bundle (Tarayıcıya İner)",
        lines: [
          { lineNumber: 1, code: "const loadReport = async () => {", highlight: "neutral" },
          { lineNumber: 2, code: "  setLoading(true);", highlight: "neutral" },
          {
            lineNumber: 3,
            code: '  const res = await fetch("https://api.taskflow.io/v1/reports", { method: "POST" });',
            highlight: "danger",
            isEvidence: true,
            annotation: "try/catch/finally yok: Hata olunca loading sonsuza kadar true kalır",
          },
          { lineNumber: 4, code: "  const data = await res.json();", highlight: "neutral" },
          { lineNumber: 5, code: "  setReport(data);", highlight: "neutral" },
          { lineNumber: 6, code: "  setLoading(false);", highlight: "danger" },
          { lineNumber: 7, code: "};", highlight: "neutral" },
        ],
      },
    ],
  },
  fixedDevTools: {
    network: [
      {
        id: "cors-req-ok",
        method: "POST",
        url: "https://api.taskflow.io/v1/reports",
        domain: "api.taskflow.io",
        path: "/v1/reports",
        status: 200,
        statusText: "OK",
        durationMs: 142,
        size: "0.7 kB",
        initiator: "ReportPanel.tsx:10",
        riskTag: "GÜVENLİ",
        requestHeaders: [
          { key: "Origin", value: "https://app.taskflow.io" },
          { key: "Content-Type", value: "application/json" },
        ],
        responseHeaders: [
          { key: "Access-Control-Allow-Origin", value: "https://app.taskflow.io" },
          { key: "Content-Type", value: "application/json" },
        ],
        responseBody: JSON.stringify({ activeUsers: 1248, conversionRate: "4.8%" }, null, 2),
      },
    ],
    console: [
      {
        id: "cors-log-ok",
        level: "info",
        timestamp: "19:37:01.310",
        source: "ReportPanel.tsx:16",
        message: "200 OK — Rapor yüklendi, finally bloğu loading state'ini temizledi.",
      },
    ],
    sources: [
      {
        id: "src-cors-fixed",
        path: "src/components/ReportPanel.tsx",
        language: "tsx",
        runtimeBadge: "Client Bundle (Tarayıcıya İner)",
        lines: [
          { lineNumber: 1, code: "const loadReport = async () => {", highlight: "neutral" },
          { lineNumber: 2, code: "  setLoading(true); setError(null);", highlight: "secure" },
          { lineNumber: 3, code: "  try {", highlight: "secure" },
          { lineNumber: 4, code: '    const res = await fetch("https://api.taskflow.io/v1/reports", { method: "POST" });', highlight: "neutral" },
          { lineNumber: 5, code: '    if (!res.ok) throw new Error(`HTTP ${res.status}`);', highlight: "secure" },
          { lineNumber: 6, code: "    setReport(await res.json());", highlight: "neutral" },
          { lineNumber: 7, code: "  } catch (err) {", highlight: "secure" },
          { lineNumber: 8, code: '    setError("Rapor yüklenemedi. Lütfen tekrar dene.");', highlight: "secure" },
          { lineNumber: 9, code: "  } finally {", highlight: "secure", annotation: "Loading asla takılı kalmaz" },
          { lineNumber: 10, code: "    setLoading(false);", highlight: "secure" },
          { lineNumber: 11, code: "  }", highlight: "neutral" },
          { lineNumber: 12, code: "};", highlight: "neutral" },
        ],
      },
    ],
  },
  evidencePrompt: {
    instruction:
      "F12 DevTools'ta Network (OPTIONS 403 → Request Headers: Origin) veya Sources sekmesinde hatayı yakalamayan fetch() satırına tıkla.",
    successTitle: "Kanıt Yakalandı: CORS Preflight Reddi & Eksik finally Bloğu",
    successDetail:
      "API sunucusu app.taskflow.io origin'ine CORS başlığı dönmediği için tarayıcı isteği kesti; frontend'de try/catch/finally olmadığı için spinner sonsuza kadar döndü.",
    foundLabel: "OPTIONS 403 CORS Blocked + Unhandled Fetch",
  },
  fixOptions: [
    {
      id: "fix-no-cors",
      title: 'fetch() içine mode: "no-cors" ekle',
      subtitle: "Tarayıcının CORS hatası vermesini sustur.",
      badge: "Yanlış Hile",
      isCorrect: false,
      codePreview: `fetch("https://api.taskflow.io/v1/reports", {\n  mode: "no-cors"\n});`,
      wrongFeedback:
        "Tuzak! mode: 'no-cors' yanıtı 'opaque' (okunamaz) yapar — res.json() yine patlar ve veri asla ekrana gelmez.",
    },
    {
      id: "fix-cors-and-finally",
      title: "API'de izinli Origin CORS başlığını aç + Frontend'de try/catch/finally ekle",
      subtitle:
        "Sunucuda yalnızca https://app.taskflow.io origin'ine izin ver, istemcide res.ok ve finally ile loading'i güvene al.",
      badge: "Mimari Çözüm",
      isCorrect: true,
      codePreview: `// Server: Access-Control-Allow-Origin: https://app.taskflow.io\n// Client: try { if (!res.ok) throw ... } finally { setLoading(false); }`,
      correctFeedback:
        "Doğru çözüm! Hem sunucu tarafında güvenli CORS izni verildi hem de istemci olası tüm ağ hatalarında donmayacak şekilde korundu.",
    },
    {
      id: "fix-timeout-spinner",
      title: "5 saniye sonra spinner'ı gizleyen setTimeout ekle",
      subtitle: "Kullanıcı sonsuz loading görmesin diye 5 saniyede kapat.",
      badge: "Semptom Örtme",
      isCorrect: false,
      codePreview: `setTimeout(() => setLoading(false), 5000);`,
      wrongFeedback:
        "Bu sadece dönen ikonu gizler; API isteği hâlâ CORS yüzünden başarısız oluyor ve kullanıcı hiçbir veri göremiyor.",
    },
  ],
  directAiChallenge: {
    question: "Adım 4 — AI'a Doğru Görevi Ver",
    subtitle:
      "Cross-origin API bağlantısı ve hata yönetimini AI'a tek seferde sağlam kurdurmak için hangi görevi verirsin?",
    options: [
      {
        id: "cors-ai-wildcard",
        label: "Riskli Wildcard Prompt",
        toneBadge: "Güvensiz",
        promptText:
          '"CORS hatası alıyorum, backendde Access-Control-Allow-Origin: * ve credentials: true yap, bir de loadingi kapat."',
        isCorrect: false,
        feedback:
          "Tarayıcılar güvenlik gereği wildcard (*) ile credentials: true kombinasyonunu zaten reddeder! Açık domain whitelist kullanmalısın.",
      },
      {
        id: "cors-ai-spec",
        label: "Mimari Spesifikasyon Prompt'u",
        toneBadge: "Mimar Seviyesi",
        promptText:
          '"Backend API\'de ALLOWED_ORIGINS env değişkeninden (https://app.taskflow.io) CORS ve OPTIONS preflight yanıtı yapılandır. Frontend fetch çağrısını try/catch/finally ile sar, res.ok kontrolü ekle ve hata durumunda kullanıcıya anlaşılır mesaj göster."',
        isCorrect: true,
        feedback:
          "Harika! Hem ortam tabanlı güvenli CORS whitelist'i hem de dayanıklı frontend hata/loading mimarisini net tarif ettin.",
      },
      {
        id: "cors-ai-vague",
        label: "Belirsiz Prompt",
        toneBadge: "Yetersiz",
        promptText: '"Loading ikonu dönüp duruyor, bunu düzelt."',
        isCorrect: false,
        feedback:
          "AI CORS hatasını görmeden sadece frontend'de spinner'ı kapatabilir; asıl ağ hatası çözümsüz kalır.",
      },
    ],
  },
  postMortem: {
    headline: "Mimari Kural #3: Her Async İstek Başarısız Olabilir — Network'ü Oku, finally ile Koru",
    whatWentWrong:
      "Lokal ortamda aynı origin'de çalışan istek, canlıda farklı domain'e geçince CORS preflight'a takıldı. Frontend'de try/catch/finally olmadığı için loading state'i sonsuza kadar true kaldı.",
    architecturalRule:
      "CORS sunucu tarafında açık izin listesiyle (origin whitelist) yönetilir; istemci tarafında ise her fetch() çağrısı res.ok kontrolü + try/catch/finally ile sarılmalıdır.",
    checklist: [
      "Sonsuz loading gördüğünde ilk iş F12 > Network ve Console sekmelerini aç.",
      "CORS hatalarını asla mode: 'no-cors' ile gizlemeye çalışma; backend origin whitelist'ini düzelt.",
      "Tüm async butonlarda setLoading(false) satırını daima finally bloğuna koy.",
    ],
    aiAuditPrompt: `Projendeki tüm fetch/API çağrılarını ve CORS ayarlarını denetle:
1. Backend'de Access-Control-Allow-Origin ayarının '*' yerine ortam değişkeninden (ALLOWED_ORIGINS) okunmasını ve OPTIONS preflight isteklerinin 204 dönmesini sağla.
2. Frontend'deki tüm async fetch çağrılarını try/catch/finally ile sar; res.ok kontrolü yap ve hata durumunda kullanıcıya net bir hata durumu (error state) göster.`,
  },
};

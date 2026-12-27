import type { CaseScenario } from "@/types/case";

export const CASE_00C_LOCALHOST_IN_PROD: CaseScenario = {
  slug: "localhost-in-production",
  code: "INC-00C",
  number: 0,
  title: "Bende Çalışıyor, Arkadaşımda Açılmıyor",
  tagline: "Kendi bilgisayarında kusursuz çalışan site canlıya alınınca arkadaşının ekranında tamamen çöktü.",
  category: "Async & HTTP/CORS",
  treeDomainId: "client-network",
  difficulty: "Başlangıç",
  xpReward: 70,
  estimatedMinutes: 3,
  availability: "active",
  defaultDevToolsTab: "network",
  briefing: {
    context:
      "AI ile bir kafe menü uygulaması yaptın. Kendi bilgisayarında (`localhost:3000`) her şey yağ gibi akıyordu. Vercel'e yükleyip linki arkadaşına attın.",
    symptom:
      "Arkadaşın linki açtığında menü hiç yüklenmiyor ve 'Bağlantı Hatası' alıyor. Senin bilgisayarında ise hâlâ çalışıyor gibi görünüyor!",
    mission:
      "Arkadaşının tarayıcısının nereye istek atmaya çalıştığını F12 Network'te yakala ve canlı ortama uygun adrese geçir.",
  },
  miniApp: {
    appName: "Kafe Menü Uygulaması",
    urlBar: "https://kafe-menu.vercel.app",
    promptLabel: "Canlı Ziyaretçi (Arkadaşının Telefonu)",
    sampleInput: "Menüyü Yükle → https://kafe-menu.vercel.app",
    actionButtonLabel: "Menüyü Getir",
    brokenOutput: {
      statusBadge: "FAILED — ERR_CONNECTION_REFUSED",
      text: "Menü yüklenemedi! Sunucuya ulaşılamıyor.",
      subtext:
        "Arkadaşının telefonu kendi içindeki `http://localhost:3000` adresine bağlanmaya çalıştı ama orada sunucu yok!",
    },
    fixedOutput: {
      statusBadge: "200 OK — Her Cihazda Çalışıyor",
      text: "• Filtre Kahve — ₺90\n• Cortado — ₺110\n• San Sebastian — ₺165",
      subtext:
        "Göreli yol (`/api/menu`) kullanıldığı için hem localhost'ta hem canlı domain'de otomatik olarak doğru sunucuya bağlandı.",
    },
  },
  brokenFlow: {
    nodes: [
      {
        id: "browser",
        label: "Arkadaşının Tarayıcısı",
        sublabel: "kafe-menu.vercel.app",
        layer: "client",
        x: 20,
        y: 50,
        health: "danger",
        badge: "LOCALHOST GÖMÜLÜ",
        inspector: {
          summary:
            "AI kodun içine sabit `http://localhost:3000/api/menu` yazmış. Her cihaz için `localhost` o cihazın KENDİSİ demektir!",
          environment: "Ziyaretçi Tarayıcısı",
          exposedData: ["fetch('http://localhost:3000/api/menu')"],
        },
      },
      {
        id: "vercel-server",
        label: "Vercel Canlı Sunucu",
        sublabel: "kafe-menu.vercel.app/api/menu",
        layer: "server",
        x: 80,
        y: 50,
        health: "warning",
        badge: "İSTEK HİÇ GELMEDİ",
        inspector: {
          summary:
            "Canlı sunucu aslında ayakta ve hazır ama tarayıcı yanlışlıkla kendi localhost'una gittiği için buraya hiç uğramadı.",
          environment: "Vercel Edge / Serverless",
        },
      },
    ],
    edges: [
      {
        id: "e-localhost-fail",
        from: "browser",
        to: "vercel-server",
        label: "http://localhost:3000 (BAĞLANTI REDDEDİLDİ)",
        protocol: "HTTP (Broken)",
        status: "danger",
        sequence: 1,
        dashed: true,
      },
    ],
  },
  fixedFlow: {
    nodes: [
      {
        id: "browser",
        label: "Arkadaşının Tarayıcısı",
        sublabel: "kafe-menu.vercel.app",
        layer: "client",
        x: 20,
        y: 50,
        health: "secure",
        badge: "GÖRELİ YOL (/api/menu)",
        inspector: {
          summary:
            "`fetch('/api/menu')` yazdığında tarayıcı otomatik olarak o an açık olan domain'i (localhost veya vercel.app) kullanır.",
          environment: "Ziyaretçi Tarayıcısı",
        },
      },
      {
        id: "vercel-server",
        label: "Vercel Canlı Sunucu",
        sublabel: "/api/menu",
        layer: "server",
        x: 80,
        y: 50,
        health: "secure",
        badge: "200 OK",
        inspector: {
          summary: "Canlı sunucu isteği karşıladı ve menü JSON'ını döndü.",
          environment: "Vercel Edge / Serverless",
        },
      },
    ],
    edges: [
      {
        id: "e-relative-ok",
        from: "browser",
        to: "vercel-server",
        label: "GET /api/menu → 200 OK",
        protocol: "HTTPS (Same-Origin)",
        status: "secure",
        sequence: 1,
      },
    ],
  },
  brokenDevTools: {
    network: [
      {
        id: "req-localhost-err",
        method: "GET",
        url: "http://localhost:3000/api/menu",
        domain: "localhost:3000",
        path: "/api/menu",
        status: 0,
        statusText: "ERR_CONNECTION_REFUSED",
        durationMs: 12,
        size: "0 B",
        initiator: "MenuList.tsx:3",
        riskTag: "CORS",
        requestHeaders: [
          {
            key: "Host",
            value: "localhost:3000",
            isEvidence: true,
            evidenceHint: "Canlı sitede `localhost:3000` hedeflenmiş! Bu kanıta tıkla.",
          },
          { key: "Origin", value: "https://kafe-menu.vercel.app" },
        ],
        responseHeaders: [],
        responseBody: JSON.stringify(
          { error: "net::ERR_CONNECTION_REFUSED — Ziyaretçinin cihazında localhost:3000 çalışmıyor!" },
          null,
          2
        ),
      },
    ],
    console: [
      {
        id: "log-local-1",
        level: "error",
        timestamp: "16:05:44.019",
        source: "MenuList.tsx:5",
        message: "Failed to load resource: net::ERR_CONNECTION_REFUSED (http://localhost:3000/api/menu)",
      },
    ],
    sources: [
      {
        id: "src-menu-broken",
        path: "src/components/MenuList.tsx",
        language: "tsx",
        runtimeBadge: "Client Bundle (Tarayıcıya İner)",
        lines: [
          { lineNumber: 1, code: '"use client";', highlight: "neutral" },
          { lineNumber: 2, code: "async function loadMenu() {", highlight: "neutral" },
          {
            lineNumber: 3,
            code: '  const res = await fetch("http://localhost:3000/api/menu");',
            highlight: "danger",
            isEvidence: true,
            annotation: "HATA: Sabit localhost adresi canlıda çalışmaz!",
          },
          { lineNumber: 4, code: "  return res.json();", highlight: "neutral" },
          { lineNumber: 5, code: "}", highlight: "neutral" },
        ],
      },
    ],
  },
  fixedDevTools: {
    network: [
      {
        id: "req-menu-ok",
        method: "GET",
        url: "https://kafe-menu.vercel.app/api/menu",
        domain: "kafe-menu.vercel.app",
        path: "/api/menu",
        status: 200,
        statusText: "OK",
        durationMs: 49,
        size: "312 B",
        initiator: "MenuList.tsx:3",
        riskTag: "GÜVENLİ",
        requestHeaders: [
          { key: "Host", value: "kafe-menu.vercel.app" },
          { key: "Accept", value: "application/json" },
        ],
        responseHeaders: [{ key: "content-type", value: "application/json" }],
        responseBody: JSON.stringify(
          {
            items: [
              { name: "Filtre Kahve", price: 90 },
              { name: "Cortado", price: 110 },
            ],
          },
          null,
          2
        ),
      },
    ],
    console: [
      {
        id: "log-local-fixed",
        level: "info",
        timestamp: "16:07:10.422",
        source: "MenuList.tsx:5",
        message: "GET /api/menu → 200 OK (same-origin).",
      },
    ],
    sources: [
      {
        id: "src-menu-fixed",
        path: "src/components/MenuList.tsx",
        language: "tsx",
        runtimeBadge: "Client Bundle (Tarayıcıya İner)",
        lines: [
          { lineNumber: 1, code: '"use client";', highlight: "neutral" },
          { lineNumber: 2, code: "async function loadMenu() {", highlight: "neutral" },
          {
            lineNumber: 3,
            code: '  const res = await fetch("/api/menu");',
            highlight: "secure",
            annotation: "GÜVENLİ: Göreli yol her ortamda çalışır",
          },
          { lineNumber: 4, code: "  return res.json();", highlight: "neutral" },
          { lineNumber: 5, code: "}", highlight: "neutral" },
        ],
      },
    ],
  },
  evidencePrompt: {
    instruction:
      "F12 Network sekmesinde `http://localhost:3000/api/menu` adresine giden kırmızı isteğe (veya Sources'taki hatalı satıra) tıkla.",
    successTitle: "Kanıt Yakalandı: Canlı Kodda Sabit `localhost:3000`",
    successDetail:
      "Site canlıda `kafe-menu.vercel.app` üzerinde açılmasına rağmen kod hâlâ `http://localhost:3000` adresini arıyor.",
    foundLabel: "GET http://localhost:3000/api/menu → ERR_CONNECTION_REFUSED",
  },
  fixOptions: [
    {
      id: "fix-ask-friend",
      title: "Arkadaşına bilgisayarında Node.js kurup projeyi çalıştırmasını söyle",
      subtitle: "Onun makinesinde de localhost:3000 açılsın.",
      badge: "Mantıksız",
      isCorrect: false,
      codePreview: `npm run dev // Her ziyaretçiden beklenemez!`,
      wrongFeedback:
        "Web sitesi ziyaretçileri kendi bilgisayarlarında sunucu çalıştırmaz; istek canlı sunucuya gitmelidir.",
    },
    {
      id: "fix-relative-url",
      title: "Sabit localhost adresini kaldır, göreli `/api/menu` yolunu kullan",
      subtitle:
        "Aynı uygulama içindeki API rotaları için domain yazmadan `/api/...` kullan.",
      badge: "Mimari Çözüm",
      isCorrect: true,
      codePreview: `// Hem localhost'ta hem canlıda otomatik çalışır:\nconst res = await fetch("/api/menu");`,
      correctFeedback:
        "Tam isabet! Göreli yol kullandığında uygulama lokal geliştirme ortamında da canlı Vercel domain'inde de sorunsuz çalışır.",
    },
    {
      id: "fix-port-change",
      title: "localhost:3000 yerine localhost:3001 yaz",
      subtitle: "Farklı bir yerel port dene.",
      badge: "Hatalı",
      isCorrect: false,
      codePreview: `fetch("http://localhost:3001/api/menu")`,
      wrongFeedback:
        "Portu değiştirsen bile `localhost` hâlâ ziyaretçinin kendi cihazını işaret eder.",
    },
  ],
  directAiChallenge: {
    question: "Adım 4 — AI'a Doğru Görevi Ver",
    subtitle:
      "Canlıya almadan önce bu hatayı kökten temizlemek için AI'a ne yazarsın?",
    options: [
      {
        id: "ai-vague",
        label: "Belirsiz Mesaj",
        toneBadge: "Yetersiz",
        promptText: '"Bende çalışıyor ama arkadaşımda açılmıyor, interneti mi yavaş?"',
        isCorrect: false,
        feedback:
          "Sorun internet hızı değil, kodda sabit kalmış `localhost:3000` adresidir.",
      },
      {
        id: "ai-clean",
        label: "Ortam-Bağımsız Mimari Talimat",
        toneBadge: "Mimar Seviyesi",
        promptText:
          '"Projedeki tüm `http://localhost:3000` sabit URL\'lerini temizle. Aynı uygulama içindeki API çağrılarını göreli `/api/...` yoluna çevir; dış servis URL\'lerini ise ortam değişkeninden (env) oku."',
        isCorrect: true,
        feedback:
          "Harika! Bu kural sayesinde 'bende çalışıyor, canlıda patladı' sorununu bir daha yaşamazsın.",
      },
      {
        id: "ai-cors-off",
        label: "Yanlış Teşhis",
        toneBadge: "İlgisiz",
        promptText: '"Veritabanı şifresini sıfırla, menü yüklenmiyor."',
        isCorrect: false,
        feedback: "İstek sunucuya bile ulaşmadı; sorun veritabanında değil istemci URL'sinde.",
      },
    ],
  },
  postMortem: {
    headline: "Altın Kural: `localhost` Herkesin Kendi Bilgisayarıdır",
    whatWentWrong:
      "AI geliştirme sırasında kolaylık olsun diye `http://localhost:3000/api/menu` adresini koda sabitledi. Senin bilgisayarında sunucu açık olduğu için çalıştı ama dışarıdaki herkesin cihazında reddedildi.",
    architecturalRule:
      "Aynı proje içindeki API rotalarına her zaman göreli yol (`/api/...`) ile istek at. Harici bir backend varsa URL'sini kodun içine değil ortam değişkenine (`NEXT_PUBLIC_API_URL`) koy.",
    checklist: [
      "Canlıya almadan önce projede `localhost` kelimesini aratıp sabit URL kalmadığından emin ol.",
      "Kendi uygulamanın API'si için her zaman `/api/...` kullan.",
      "Canlı siteyi mutlaka gizli sekmede veya telefonda test et.",
    ],
    aiAuditPrompt: `Tüm projede "localhost" ve "127.0.0.1" geçen yerleri tara:
1. Aynı Next.js uygulamasındaki API çağrılarını göreli "/api/..." formatına çevir.
2. Harici API adresleri varsa bunları ortam değişkenlerinden (process.env) okuyacak şekilde düzenle.`,
  },
};

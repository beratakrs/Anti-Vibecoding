import type { CaseScenario } from "@/types/case";

export const CASE_01_API_LEAK: CaseScenario = {
  slug: "f12-api-key-leak",
  code: "INC-01",
  number: 1,
  title: "F12 Açıldı, Her Şey Sızdı",
  tagline: "Client bundle içine gömülen gizli API anahtarı canlıda 4 dakikada çalındı.",
  category: "Güvenlik & API Key",
  treeDomainId: "client-network",
  difficulty: "Kolay",
  xpReward: 100,
  estimatedMinutes: 4,
  availability: "active",
  defaultDevToolsTab: "network",
  briefing: {
    context:
      "AI asistanınla 20 dakikada bir 'PDF / Metin Özetleyici' SaaS yaptın ve Vercel'de yayına aldın. Uygulama sorunsuz çalışıyor gibi görünüyor.",
    symptom:
      "Yayından 2 saat sonra OpenAI panelinden $420 kullanım uyarısı geldi. Kendi sitende sadece 3 deneme yapmıştın.",
    mission:
      "Önce uygulamayı çalıştırıp isteği gözlemle, sonra F12 DevTools'ta sızan kanıtı yakala, mimariyi düzelt ve AI'a doğru denetim görevini ver.",
  },
  miniApp: {
    appName: "QuickNote AI",
    urlBar: "https://quicknote-ai.vercel.app/summarize",
    promptLabel: "Özetlenecek toplantı notu",
    sampleInput:
      "Q4 ürün yol haritasında ödeme altyapısı geçişi 15 Kasım'a çekildi. Mobil ekip yeni onboarding ekranlarını cuma günü test ortamına alacak.",
    actionButtonLabel: "AI ile Özetle",
    brokenOutput: {
      statusBadge: "200 OK — Ama kritik sızıntı var",
      text: "• Ödeme geçişi 15 Kasım'a alındı.\n• Mobil onboarding cuma günü testte.",
      subtext:
        "Kullanıcı ekranında her şey normal görünüyor! Ancak tarayıcı doğrudan OpenAI'a gizli anahtarınla istek attı.",
    },
    fixedOutput: {
      statusBadge: "200 OK — Sunucu üzerinden güvenli",
      text: "• Ödeme geçişi 15 Kasım'a alındı.\n• Mobil onboarding cuma günü testte.",
      subtext:
        "Tarayıcı yalnızca kendi /api/summarize rotana konuştu. API anahtarı sunucuda kaldı ve istemciye hiç inmedi.",
    },
  },
  brokenFlow: {
    nodes: [
      {
        id: "browser",
        label: "Tarayıcı (Client)",
        sublabel: "SummarizeButton.tsx",
        layer: "client",
        x: 16,
        y: 50,
        health: "danger",
        badge: "NEXT_PUBLIC_ KEY GÖMÜLÜ",
        inspector: {
          summary:
            "Next.js 'use client' bileşeni tarayıcıya indirilen JavaScript paketinin (bundle) içine derlenir. NEXT_PUBLIC_ ile başlayan her değişken düz metin olarak herkese açıktır.",
          environment: "Browser Runtime (Herkese Açık)",
          exposedData: [
            "NEXT_PUBLIC_OPENAI_KEY = sk-live-9fA2...x8K4",
            "Doğrudan api.openai.com çağrısı",
          ],
          notes:
            "Herhangi bir ziyaretçi F12 > Network veya Sources sekmesinden bu anahtarı saniyeler içinde kopyalayabilir.",
        },
      },
      {
        id: "nextjs-server",
        label: "Next.js Server Route",
        sublabel: "/api/summarize (ATLANDI)",
        layer: "server",
        x: 50,
        y: 22,
        health: "warning",
        badge: "KULLANILMIYOR",
        inspector: {
          summary:
            "Sunucu katmanı tamamen baypas edildi. AI kodu kolay yoldan doğrudan tarayıcı içinden fetch() atacak şekilde yazmış.",
          environment: "Node.js / Edge Runtime (Güvenli Bölge)",
          notes:
            "Gizli anahtarlar yalnızca sunucu ortamında (process.env.OPENAI_API_KEY) okunmalı ve tarayıcıya asla gönderilmemelidir.",
        },
      },
      {
        id: "openai-api",
        label: "OpenAI API",
        sublabel: "api.openai.com/v1/responses",
        layer: "external",
        x: 84,
        y: 50,
        health: "danger",
        badge: "ANAHTAR AÇIKTA",
        inspector: {
          summary:
            "OpenAI sunucusu isteği kabul etti ve 200 OK döndü. Ancak Authorization başlığı kullanıcının tarayıcısından doğrudan çıktığı için tüm istek trafiği açıkta kaldı.",
          environment: "3. Parti SaaS API",
          headers: {
            Authorization: "Bearer sk-live-9fA2c71d8E4b...x8K4",
            "Content-Type": "application/json",
            Origin: "https://quicknote-ai.vercel.app",
          },
        },
      },
      {
        id: "attacker",
        label: "F12 / Bot Tarayıcı",
        sublabel: "DevTools & Scraper",
        layer: "client",
        x: 50,
        y: 82,
        health: "danger",
        badge: "ANAHTAR ÇALINDI",
        inspector: {
          summary:
            "Kötü niyetli bir kullanıcı veya otomatik bot, tarayıcıya inen JS dosyasını tarayarak sk-live-... anahtarını saniyeler içinde ele geçirdi.",
          environment: "Dış Gözlemci",
          exposedData: ["Bearer sk-live-9fA2c71d8E4b...x8K4"],
          notes:
            "Frontend'de çalışan hiçbir kod 'gizli' değildir. Gizli kalması gereken her şey sunucuda yaşamalıdır.",
        },
      },
    ],
    edges: [
      {
        id: "e-browser-openai",
        from: "browser",
        to: "openai-api",
        label: "POST + Bearer sk-live-...",
        protocol: "HTTPS (Direct Client)",
        status: "danger",
        sequence: 1,
      },
      {
        id: "e-browser-attacker",
        from: "browser",
        to: "attacker",
        label: "JS Bundle & Network Sızıntısı",
        protocol: "F12 Inspect",
        status: "danger",
        sequence: 2,
        dashed: true,
      },
      {
        id: "e-browser-server-unused",
        from: "browser",
        to: "nextjs-server",
        label: "Kullanılmıyor",
        status: "idle",
        sequence: 0,
        dashed: true,
      },
    ],
  },
  fixedFlow: {
    nodes: [
      {
        id: "browser",
        label: "Tarayıcı (Client)",
        sublabel: "SummarizeButton.tsx",
        layer: "client",
        x: 16,
        y: 50,
        health: "secure",
        badge: "ANAHTAR YOK",
        inspector: {
          summary:
            "Client Component artık sadece metni kendi sunucuna (/api/summarize) gönderiyor. Tarayıcı paketinde hiçbir gizli anahtar bulunmuyor.",
          environment: "Browser Runtime (Temiz)",
          notes: "F12 açılsa bile saldırgan sadece kendi yazdığı metni ve özet yanıtını görür.",
        },
      },
      {
        id: "nextjs-server",
        label: "Next.js Server Route",
        sublabel: "app/api/summarize/route.ts",
        layer: "server",
        x: 50,
        y: 50,
        health: "secure",
        badge: "process.env.OPENAI_API_KEY",
        inspector: {
          summary:
            "Sunucu rotası isteği doğrular, rate-limit uygular ve yalnızca sunucuda yaşayan OPENAI_API_KEY ile OpenAI'a güvenli çağrı yapar.",
          environment: "Server Runtime (İzole & Gizli)",
          notes: "NEXT_PUBLIC_ öneki kaldırıldığı için Next.js bu anahtarı asla tarayıcıya derlemez.",
        },
      },
      {
        id: "openai-api",
        label: "OpenAI API",
        sublabel: "api.openai.com/v1/responses",
        layer: "external",
        x: 84,
        y: 50,
        health: "secure",
        badge: "SERVER-TO-SERVER",
        inspector: {
          summary:
            "İstek doğrudan sunucudan sunucuya ulaştı. Anahtar hiçbir zaman son kullanıcının cihazına değmedi.",
          environment: "3. Parti SaaS API",
          notes: "Yalnızca özet metni istemciye geri döndürülür.",
        },
      },
    ],
    edges: [
      {
        id: "e-browser-server-ok",
        from: "browser",
        to: "nextjs-server",
        label: "POST /api/summarize (Anahtarsız)",
        protocol: "Same-Origin HTTPS",
        status: "secure",
        sequence: 1,
      },
      {
        id: "e-server-openai-ok",
        from: "nextjs-server",
        to: "openai-api",
        label: "POST + Server Secret Key",
        protocol: "Server-to-Server",
        status: "secure",
        sequence: 2,
      },
    ],
  },
  brokenDevTools: {
    network: [
      {
        id: "req-1",
        method: "GET",
        url: "https://quicknote-ai.vercel.app/_next/static/chunks/app/summarize.js",
        domain: "quicknote-ai.vercel.app",
        path: "/_next/static/chunks/summarize.js",
        status: 200,
        statusText: "OK",
        durationMs: 42,
        size: "18.4 kB",
        initiator: "document",
        requestHeaders: [
          { key: "Accept", value: "*/*" },
          { key: "Referer", value: "https://quicknote-ai.vercel.app/summarize" },
        ],
        responseHeaders: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
        responseBody:
          '/* Bundled client code */\nconst API_KEY = "sk-live-9fA2c71d8E4b90QpLm77x8K4";\nasync function summarize(text) { return fetch("https://api.openai.com/v1/responses", ...); }',
      },
      {
        id: "req-2",
        method: "POST",
        url: "https://api.openai.com/v1/responses",
        domain: "api.openai.com",
        path: "/v1/responses",
        status: 200,
        statusText: "OK",
        durationMs: 684,
        size: "1.2 kB",
        initiator: "SummarizeButton.tsx:14",
        riskTag: "SIZINTI",
        requestHeaders: [
          { key: "Host", value: "api.openai.com" },
          { key: "Origin", value: "https://quicknote-ai.vercel.app" },
          { key: "Content-Type", value: "application/json" },
          {
            key: "Authorization",
            value: "Bearer sk-live-9fA2c71d8E4b90QpLm77x8K4",
            isEvidence: true,
            evidenceHint: "Gizli API anahtarı tarayıcı isteğinde düz metin olarak sızıyor!",
          },
        ],
        responseHeaders: [
          { key: "Content-Type", value: "application/json" },
          { key: "x-ratelimit-remaining-requests", value: "4999" },
        ],
        requestPayload: JSON.stringify(
          {
            model: "gpt-4.1-mini",
            input: "Q4 ürün yol haritasında ödeme altyapısı geçişi 15 Kasım'a çekildi...",
          },
          null,
          2
        ),
        responseBody: JSON.stringify(
          {
            id: "resp_01J9X2K",
            status: "completed",
            output_text:
              "• Ödeme geçişi 15 Kasım'a alındı.\n• Mobil onboarding cuma günü testte.",
          },
          null,
          2
        ),
      },
    ],
    console: [
      {
        id: "log-1",
        level: "info",
        timestamp: "19:04:11.102",
        source: "SummarizeButton.tsx:11",
        message: "Özetleme isteği başlatılıyor...",
      },
      {
        id: "log-2",
        level: "warn",
        timestamp: "19:04:11.118",
        source: "SecurityAuditor",
        message:
          "Uyarı: Tarayıcı doğrudan 3. parti api.openai.com adresine Bearer token gönderdi. Network sekmesindeki Request Headers alanını incele.",
      },
      {
        id: "log-3",
        level: "info",
        timestamp: "19:04:11.786",
        source: "SummarizeButton.tsx:24",
        message: "Özet başarıyla alındı (684ms). Kullanıcı ekranda hiçbir hata görmedi.",
      },
    ],
    sources: [
      {
        id: "src-client",
        path: "src/components/SummarizeButton.tsx",
        language: "tsx",
        runtimeBadge: "Client Bundle (Tarayıcıya İner)",
        lines: [
          { lineNumber: 1, code: '"use client";', highlight: "neutral" },
          { lineNumber: 2, code: 'import { useState } from "react";', highlight: "neutral" },
          { lineNumber: 3, code: "", highlight: "neutral" },
          {
            lineNumber: 4,
            code: "export function SummarizeButton({ text }: { text: string }) {",
            highlight: "neutral",
          },
          {
            lineNumber: 5,
            code: "  const handleSummarize = async () => {",
            highlight: "neutral",
          },
          {
            lineNumber: 6,
            code: '    const res = await fetch("https://api.openai.com/v1/responses", {',
            highlight: "danger",
            annotation: "Doğrudan dış API çağrısı",
          },
          { lineNumber: 7, code: '      method: "POST",', highlight: "neutral" },
          { lineNumber: 8, code: "      headers: {", highlight: "neutral" },
          {
            lineNumber: 9,
            code: '        "Content-Type": "application/json",',
            highlight: "neutral",
          },
          {
            lineNumber: 10,
            code: "        Authorization: `Bearer ${process.env.NEXT_PUBLIC_OPENAI_KEY}`,",
            highlight: "danger",
            isEvidence: true,
            annotation: "KRİTİK SIZINTI: NEXT_PUBLIC_ tarayıcıya düz metin gömülür",
          },
          { lineNumber: 11, code: "      },", highlight: "neutral" },
          {
            lineNumber: 12,
            code: '      body: JSON.stringify({ model: "gpt-4.1-mini", input: text }),',
            highlight: "neutral",
          },
          { lineNumber: 13, code: "    });", highlight: "neutral" },
          { lineNumber: 14, code: "    return res.json();", highlight: "neutral" },
          { lineNumber: 15, code: "  };", highlight: "neutral" },
          { lineNumber: 16, code: "}", highlight: "neutral" },
        ],
      },
    ],
  },
  fixedDevTools: {
    network: [
      {
        id: "req-fixed-1",
        method: "POST",
        url: "https://quicknote-ai.vercel.app/api/summarize",
        domain: "quicknote-ai.vercel.app",
        path: "/api/summarize",
        status: 200,
        statusText: "OK",
        durationMs: 712,
        size: "0.9 kB",
        initiator: "SummarizeButton.tsx:10",
        riskTag: "GÜVENLİ",
        requestHeaders: [
          { key: "Host", value: "quicknote-ai.vercel.app" },
          { key: "Origin", value: "https://quicknote-ai.vercel.app" },
          { key: "Content-Type", value: "application/json" },
        ],
        responseHeaders: [
          { key: "Content-Type", value: "application/json" },
          { key: "X-Powered-By", value: "Next.js Route Handler" },
        ],
        requestPayload: JSON.stringify(
          {
            text: "Q4 ürün yol haritasında ödeme altyapısı geçişi 15 Kasım'a çekildi...",
          },
          null,
          2
        ),
        responseBody: JSON.stringify(
          {
            summary:
              "• Ödeme geçişi 15 Kasım'a alındı.\n• Mobil onboarding cuma günü testte.",
          },
          null,
          2
        ),
      },
    ],
    console: [
      {
        id: "log-fixed-1",
        level: "info",
        timestamp: "19:06:02.114",
        source: "SummarizeButton.tsx:8",
        message: "POST /api/summarize (same-origin) gönderildi. Header içinde gizli anahtar yok.",
      },
      {
        id: "log-fixed-2",
        level: "info",
        timestamp: "19:06:02.826",
        source: "SecurityAuditor",
        message: "Doğrulandı: OPENAI_API_KEY yalnızca sunucu ortamında kullanıldı, tarayıcıya sızmadı.",
      },
    ],
    sources: [
      {
        id: "src-fixed-route",
        path: "src/app/api/summarize/route.ts",
        language: "ts",
        runtimeBadge: "Server Route (Gizli)",
        lines: [
          { lineNumber: 1, code: 'import { NextResponse } from "next/server";', highlight: "neutral" },
          { lineNumber: 2, code: "", highlight: "neutral" },
          { lineNumber: 3, code: "export async function POST(req: Request) {", highlight: "neutral" },
          { lineNumber: 4, code: "  const { text } = await req.json();", highlight: "neutral" },
          {
            lineNumber: 5,
            code: '  const res = await fetch("https://api.openai.com/v1/responses", {',
            highlight: "secure",
          },
          { lineNumber: 6, code: '    method: "POST",', highlight: "neutral" },
          { lineNumber: 7, code: "    headers: {", highlight: "neutral" },
          { lineNumber: 8, code: '      "Content-Type": "application/json",', highlight: "neutral" },
          {
            lineNumber: 9,
            code: "      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,",
            highlight: "secure",
            annotation: "GÜVENLİ: NEXT_PUBLIC_ yok, sadece sunucuda okunur",
          },
          { lineNumber: 10, code: "    },", highlight: "neutral" },
          {
            lineNumber: 11,
            code: '    body: JSON.stringify({ model: "gpt-4.1-mini", input: text }),',
            highlight: "neutral",
          },
          { lineNumber: 12, code: "  });", highlight: "neutral" },
          { lineNumber: 13, code: "  const data = await res.json();", highlight: "neutral" },
          { lineNumber: 14, code: "  return NextResponse.json({ summary: data.output_text });", highlight: "secure" },
          { lineNumber: 15, code: "}", highlight: "neutral" },
        ],
      },
    ],
  },
  evidencePrompt: {
    instruction:
      "Aşağıdaki F12 DevTools panelinde Network (POST /v1/responses → Request Headers) veya Sources sekmesini aç ve sızan gizli anahtar satırına tıkla.",
    successTitle: "Kanıt Yakalandı: Client Bundle & Network Sızıntısı",
    successDetail:
      "NEXT_PUBLIC_OPENAI_KEY tarayıcıya düz metin olarak inmiş ve Authorization: Bearer sk-live-... başlığıyla dışarı çıkmış.",
    foundLabel: "Authorization: Bearer sk-live-9fA2...x8K4",
  },
  fixOptions: [
    {
      id: "fix-base64",
      title: "API anahtarını Base64 ile gizleyip Client'ta çöz",
      subtitle: "atob() ile anahtarı kodlayarak kaynak kodda okunmasını zorlaştır.",
      badge: "Kozmetik Gizleme",
      isCorrect: false,
      codePreview: `const key = atob("c2stbGl2ZS05ZkEy...");\nfetch("https://api.openai.com/v1/responses", {\n  headers: { Authorization: \`Bearer \${key}\` }\n});`,
      wrongFeedback:
        "Tuzak! Base64 şifreleme değildir. Tarayıcı isteği attığı anda F12 > Network sekmesinde anahtar yine düz metin olarak görünür.",
    },
    {
      id: "fix-server-route",
      title: "Çağrıyı Next.js Server Route (/api/summarize) katmanına taşı",
      subtitle:
        "NEXT_PUBLIC_ önekini kaldır, OPENAI_API_KEY'i yalnızca sunucuda oku ve Client'tan kendi API rotana istek at.",
      badge: "Mimari Çözüm",
      isCorrect: true,
      codePreview: `// Client: fetch("/api/summarize", { method: "POST", body })\n// Server (app/api/summarize/route.ts):\nheaders: { Authorization: \`Bearer \${process.env.OPENAI_API_KEY}\` }`,
      correctFeedback:
        "Doğru mimari karar! Anahtar artık tarayıcı paketine hiç girmiyor; Client sadece kendi sunucuna istek atıyor. Şimdi güvenli akışı test et.",
    },
    {
      id: "fix-hide-console",
      title: "Production ortamında sağ tık ve F12 tuşunu engelle",
      subtitle: "Kullanıcıların DevTools açmasını zorlaştırarak anahtarı koru.",
      badge: "Yanıltıcı Güvenlik",
      isCorrect: false,
      codePreview: `window.addEventListener("contextmenu", e => e.preventDefault());`,
      wrongFeedback:
        "Tarayıcı kullanıcının makinesinde çalışır; sağ tıkı engellesen bile cURL veya proxy ile JS bundle 1 saniyede okunur.",
    },
  ],
  directAiChallenge: {
    question: "Adım 4 — AI'a Doğru Görevi Ver",
    subtitle:
      "Mimariyi anladın. Peki gerçek projende Cursor veya Claude'a bu hatayı kalıcı olarak düzelttirmek için hangi görevi verirsin?",
    options: [
      {
        id: "ai-vague",
        label: "Belirsiz Prompt",
        toneBadge: "Yetersiz",
        promptText:
          '"API keyim çalınmış, lütfen bunu gizle ve daha güvenli yap. Mümkünse kimse görmesin."',
        isCorrect: false,
        feedback:
          "AI bu kadar belirsiz bir görevde anahtarı yine client içinde obfuscate etmeye veya yarım yamalak gizlemeye çalışabilir. Mimari sınırı açıkça çizmelisin.",
      },
      {
        id: "ai-architect",
        label: "Mimari Spesifikasyon Prompt'u",
        toneBadge: "Mimar Seviyesi",
        promptText:
          '"NEXT_PUBLIC_OPENAI_KEY kullanımını tüm client bileşenlerinden kaldır. /api/summarize Route Handler oluştur, anahtarı yalnızca sunucuda process.env.OPENAI_API_KEY olarak oku ve istemciyi bu endpointe yönlendir."',
        isCorrect: true,
        feedback:
          "Mükemmel! AI'a tam olarak hangi katmanda ne yapacağını, hangi ortam değişkenini kaldıracağını ve sınırın nerede olduğunu net söyledin.",
      },
      {
        id: "ai-wrong-layer",
        label: "Yanlış Katman Prompt'u",
        toneBadge: "Riskli",
        promptText:
          '"OpenAI anahtarını localStorage içine şifreli kaydet, kullanıcı giriş yapınca oradan okuyup istek atsın."',
        isCorrect: false,
        feedback:
          "localStorage da tarayıcıdadır! Kullanıcının tarayıcısına giren hiçbir gizli anahtar güvende değildir.",
      },
    ],
  },
  postMortem: {
    headline: "Mimari Kural #1: Tarayıcıya İnen Hiçbir Şey Gizli Değildir",
    whatWentWrong:
      "AI asistanı hızlı çalışan bir demo üretmek için 'use client' bileşeninin içinden doğrudan OpenAI'a fetch() attı ve anahtarı NEXT_PUBLIC_ önekiyle tanımladı. Next.js build aşamasında bu anahtarı herkesin indirdiği JS dosyasına düz metin olarak gömdü.",
    architecturalRule:
      "Gizli anahtarlar (OpenAI, Stripe Secret, Supabase Service Role) yalnızca sunucu tarafında (Route Handler / Server Action) okunmalıdır. Tarayıcı sadece senin kontrolündeki backend endpoint'ine konuşur.",
    checklist: [
      "Gizli anahtarlarda asla NEXT_PUBLIC_ veya VITE_ öneki kullanma.",
      "Canlıya almadan önce F12 > Network sekmesinde dış API domainlerine giden Authorization başlığı var mı kontrol et.",
      "Sızan bir anahtar fark edersen kodu düzeltmek yetmez — eski anahtarı hemen iptal (revoke) edip yenisini üret.",
    ],
    aiAuditPrompt: `Bu projedeki tüm 'use client' bileşenlerini ve frontend dosyalarını tara.
1. NEXT_PUBLIC_ veya client tarafında kullanılan herhangi bir gizli API anahtarı (OpenAI, Anthropic, Stripe, Service Role vb.) varsa tespit et.
2. Bu 3. parti API çağrılarını Next.js App Router sunucu rotalarına (src/app/api/.../route.ts) taşı.
3. Gizli anahtarları yalnızca sunucu ortam değişkeninden (process.env.SECRET_NAME) oku ve istemciye sadece güvenli yanıt verisini döndür.`,
  },
};

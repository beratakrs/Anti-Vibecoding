import type { CaseScenario } from "@/types/case";

export const CASE_12_RATE_LIMIT_STORM: CaseScenario = {
  slug: "bot-rate-limit-storm",
  code: "INC-12",
  number: 12,
  title: "Bot 1 Dakikada 4.000 AI İsteği Attı",
  tagline: "API anahtarın sunucuda gizliydi ama endpoint'te Rate Limit olmadığı için bir bot bütçeni 10 dakikada bitirdi.",
  category: "SQL & Performans",
  treeDomainId: "scale-performance",
  difficulty: "Orta",
  xpReward: 260,
  estimatedMinutes: 4,
  availability: "active",
  workbenchType: "server-logs",
  defaultDevToolsTab: "network",
  briefing: {
    context:
      "INC-01'den dersini aldın: OpenAI anahtarını sunucudaki `/api/ai/generate` rotasına taşıdın. Ama rotaya hiçbir hız sınırı (Rate Limit) koymadın.",
    symptom:
      "Tek bir IP adresi saniyede 65 istek atan basit bir döngü başlattı! 1 dakikada 4.000 ücretli AI çağrısı işlendi ve sunucu kilitlendi.",
    mission:
      "Olayı tetikle, Server Logs panelinde aynı IP'den gelen sınırsız `200 OK` fırtınasını yakala ve `429 Too Many Requests` kalkanını kur.",
  },
  miniApp: {
    appName: "AI Copywriter API",
    urlBar: "https://copywriter.app/api/ai/generate",
    promptLabel: "Gelen Trafik Simülasyonu",
    sampleInput: "Tek IP (185.220.101.4) → 1 dakikada 4.000 POST isteği!",
    actionButtonLabel: "Bot Trafiğini Simüle Et",
    brokenOutput: {
      statusBadge: "200 OK × 4.000 — FATURA PATLADI!",
      text: "4.000/4.000 istek OpenAI'a iletildi! Anlık maliyet: $184 / dakika",
      subtext:
        "Endpoint'te Rate Limiter olmadığı için sunucu aynı IP'den gelen 4.000 isteğin hepsini kabul etti.",
    },
    fixedOutput: {
      statusBadge: "429 Too Many Requests — Bot Engellendi!",
      text: "İlk 10 istek: 200 OK | Kalan 3.990 bot isteği: 429 Too Many Requests (Maliyet: $0.00)",
      subtext:
        "Redis/Upstash sliding-window rate limiter devreye girdi ve bot trafiğini OpenAI'a ulaşmadan kesti.",
    },
  },
  brokenFlow: {
    nodes: [
      { id: "browser", label: "Bot Script (1 IP)", sublabel: "65 istek / sn", layer: "client", x: 18, y: 50, health: "danger", badge: "FLOOD", inspector: { summary: "Tek IP'den saniyede 65 istek geliyor.", environment: "Bot" } },
      { id: "api", label: "/api/ai/generate", sublabel: "Rate Limit YOK", layer: "server", x: 52, y: 50, health: "danger", badge: "SINIRSIZ", inspector: { summary: "Gelen her istek kontrolsüz işleniyor.", environment: "Next.js API" } },
      { id: "openai", label: "OpenAI API", sublabel: "4.000 Ücretli Çağrı", layer: "external", x: 84, y: 50, health: "danger", badge: "$184/DK", inspector: { summary: "Fatura hızla yükseliyor.", environment: "OpenAI" } },
    ],
    edges: [
      { id: "e1", from: "browser", to: "api", label: "4.000 POST / dk", protocol: "HTTPS", status: "danger", sequence: 1 },
      { id: "e2", from: "api", to: "openai", label: "4.000 Token Çağrısı!", protocol: "HTTPS", status: "danger", sequence: 2 },
    ],
  },
  fixedFlow: {
    nodes: [
      { id: "browser", label: "Bot Script (1 IP)", sublabel: "65 istek / sn", layer: "client", x: 18, y: 50, health: "warning", badge: "ENGELLENDİ", inspector: { summary: "Bot 11. istekten itibaren 429 aldı.", environment: "Bot" } },
      { id: "api", label: "/api/ai/generate", sublabel: "Upstash Rate Limit", layer: "server", x: 52, y: 50, health: "secure", badge: "429 KALKANI", inspector: { summary: "Dakikada max 10 istek sınırı aktif.", environment: "Next.js API" } },
      { id: "openai", label: "OpenAI API", sublabel: "Bütçe Korundu", layer: "external", x: 84, y: 50, health: "secure", badge: "GÜVENDE", inspector: { summary: "Bot istekleri buraya ulaşamadı.", environment: "OpenAI" } },
    ],
    edges: [
      { id: "e1f", from: "browser", to: "api", label: "429 Too Many Requests", protocol: "HTTPS", status: "secure", sequence: 1 },
    ],
  },
  brokenDevTools: {
    network: [
      {
        id: "req-bot-flood",
        method: "POST",
        url: "https://copywriter.app/api/ai/generate",
        domain: "copywriter.app",
        path: "/api/ai/generate",
        status: 200,
        statusText: "OK (İstek #3,998 — Limit Yok!)",
        durationMs: 920,
        size: "1.4 KB",
        initiator: "python-requests/2.31 (185.220.101.4)",
        riskTag: "DARBOĞAZ",
        requestHeaders: [
          {
            key: "X-Forwarded-For",
            value: "185.220.101.4 (Son 60 sn: 3,998 istek — Rate Limit YOK!)",
            isEvidence: true,
            evidenceHint: "Tek IP 60 saniyede ~4.000 kez 200 OK almış! Kanıt olarak tıkla.",
          },
        ],
        responseHeaders: [{ key: "content-type", value: "application/json" }],
        responseBody: JSON.stringify({ text: "AI metni üretildi", costUsd: 0.046 }, null, 2),
      },
    ],
    console: [
      { id: "l1", level: "error", timestamp: "02:11:04", source: "BillingAlert", message: "IP 185.220.101.4 son 60 saniyede 4.000 AI çağrısı yaptı!" },
    ],
    sources: [
      {
        id: "src-rl-broken",
        path: "src/app/api/ai/generate/route.ts",
        language: "ts",
        runtimeBadge: "Server Route (Gizli)",
        lines: [
          { lineNumber: 1, code: "export async function POST(req: Request) {", highlight: "neutral" },
          { lineNumber: 2, code: "  // 🚨 Rate limit kontrolü yok — sınırsız OpenAI çağrısı!", highlight: "danger", isEvidence: true },
          { lineNumber: 3, code: "  const result = await openai.responses.create(...);", highlight: "danger" },
          { lineNumber: 4, code: "}", highlight: "neutral" },
        ],
      },
    ],
  },
  fixedDevTools: {
    network: [
      {
        id: "req-bot-429",
        method: "POST",
        url: "https://copywriter.app/api/ai/generate",
        domain: "copywriter.app",
        path: "/api/ai/generate",
        status: 429,
        statusText: "Too Many Requests",
        durationMs: 7,
        size: "82 B",
        initiator: "python-requests/2.31 (185.220.101.4)",
        riskTag: "GÜVENLİ",
        requestHeaders: [{ key: "X-Forwarded-For", value: "185.220.101.4" }],
        responseHeaders: [{ key: "Retry-After", value: "60" }],
        responseBody: JSON.stringify({ error: "Rate limit aşıldı. 60 saniye sonra tekrar dene." }, null, 2),
      },
    ],
    console: [
      { id: "l2", level: "info", timestamp: "02:14:10", source: "RateLimiter", message: "429 Too Many Requests: IP 185.220.101.4 engellendi." },
    ],
    sources: [
      {
        id: "src-rl-fixed",
        path: "src/app/api/ai/generate/route.ts",
        language: "ts",
        runtimeBadge: "Server Route (Gizli)",
        lines: [
          { lineNumber: 1, code: "const { success } = await ratelimit.limit(ip);", highlight: "secure" },
          { lineNumber: 2, code: 'if (!success) return Response.json({ error: "429" }, { status: 429 });', highlight: "secure" },
        ],
      },
    ],
  },
  evidencePrompt: {
    instruction:
      "Alttaki Server Logs panelinde tek IP'den 60 saniyede 3.998 kez `200 OK` alan kırmızı `X-Forwarded-For` satırına tıkla.",
    successTitle: "Kanıt Yakalandı: Sınırsız Bot Trafiği (Rate Limit Eksik)",
    successDetail:
      "API anahtarın gizli olsa bile korumasız bir `/api/ai/...` endpoint'i botlar tarafından sınırsızca çağrılıp bütçeni tüketebilir.",
    foundLabel: "1 IP → 3,998 POST / 60s (200 OK)",
  },
  fixOptions: [
    {
      id: "fix-btn-delay",
      title: "Frontend'de butona basınca 3 saniye bekleme (setTimeout) koy",
      subtitle: "Kullanıcı hızlı tıklayamasın.",
      badge: "Aşılabilir",
      isCorrect: false,
      codePreview: `setTimeout(() => setDisabled(false), 3000);`,
      wrongFeedback: "Bot tarayıcı butonuna basmaz, doğrudan `/api/ai/generate` adresine Python/cURL ile istek atar!",
    },
    {
      id: "fix-upstash-rl",
      title: "Sunucu rotasına Redis/Upstash Sliding-Window Rate Limiter ekle (`429`)",
      subtitle: "IP/Kullanıcı başına dakikada max 10 istek sınırı koy, aşanlara 429 dön.",
      badge: "Mimari Çözüm",
      isCorrect: true,
      codePreview: `const { success } = await ratelimit.limit(userId ?? ip);\nif (!success) return NextResponse.json({ error: "Rate limit" }, { status: 429 });`,
      correctFeedback: "Harika! Bot trafiği OpenAI'a ulaşmadan 7ms içinde 429 ile kesiliyor.",
    },
  ],
  directAiChallenge: {
    question: "Adım 4 — AI'a Doğru Görevi Ver",
    subtitle: "Ücretli AI ve Auth endpoint'lerini botlardan korumak için AI'a ne yazarsın?",
    options: [
      {
        id: "ai-memory-map",
        label: "Sadece Client Sayaç",
        toneBadge: "Güvensiz",
        promptText: '"localStorage\'da kaç kez bastığını say, 10\'u geçerse engelle."',
        isCorrect: false,
        feedback: "localStorage tarayıcıdadır, botlar bunu hiç umursamaz.",
      },
      {
        id: "ai-redis-rl",
        label: "Sunucu Tabanlı Dağıtık Rate Limit",
        toneBadge: "Mimar Seviyesi",
        promptText:
          '"/api/ai/* ve /api/auth/* rotalarına Upstash Redis tabanlı sliding-window rate limiter ekle (kullanıcı ID veya IP başına 10 istek/dk). Limit aşımında Retry-After başlığı ile HTTP 429 dön."',
        isCorrect: true,
        feedback: "Tam üretim standardı!",
      },
    ],
  },
  postMortem: {
    headline: "Maliyet Kalkanı: Gizli API Key Yetmez, Rate Limit Şarttır",
    whatWentWrong:
      "OpenAI anahtarı sunucuda gizliydi ancak `/api/ai/generate` rotasında hız sınırı olmadığı için tek bir IP binlerce çağrı yaptı.",
    architecturalRule:
      "Her ücretli (AI, SMS, E-posta) ve hassas (Login, Signup) sunucu endpoint'i dağıtık bir Rate Limiter (`429 Too Many Requests`) arkasında olmalıdır.",
    checklist: [
      "Tüm AI ve Auth rotalarına IP/User bazlı Rate Limit ekle.",
      "OpenAI/Anthropic panelinden mutlaka aylık harcama tavanı (hard spending limit) tanımla.",
    ],
    aiAuditPrompt: `Projendeki tüm /api/ai/*, /api/auth/* ve e-posta gönderen endpoint'lere dağıtık rate limiting (429 Too Many Requests + Retry-After) ekle.`,
  },
};

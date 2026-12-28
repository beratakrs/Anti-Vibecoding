import type { CaseScenario } from "@/types/case";

export const CASE_13_CDN_CACHE_LEAK: CaseScenario = {
  slug: "cdn-public-cache-leak",
  code: "INC-13",
  number: 13,
  title: "Ahmet Girdi, Zeynep'in Profili Açıldı!",
  tagline: "Kişisel `/api/me` rotasına yanlışlıkla `Cache-Control: public, s-maxage=300` yazıldı; CDN herkesin özel profilini başkasına gösterdi.",
  category: "SQL & Performans",
  treeDomainId: "scale-performance",
  difficulty: "Zor",
  xpReward: 420,
  estimatedMinutes: 5,
  availability: "active",
  workbenchType: "server-logs",
  defaultDevToolsTab: "network",
  briefing: {
    context:
      "Siteyi hızlandırmak için AI'a 'tüm API yanıtlarına CDN önbellek (cache) ekle' dedin. AI, `/api/me` (kişisel hesap) rotasına da `public, s-maxage=300` ekledi.",
    symptom:
      "Zeynep kendi profiline girdikten 10 saniye sonra Ahmet giriş yaptı ve ekranda Zeynep'in e-posta, telefon ve fatura bilgilerini gördü!",
    mission:
      "Olayı tetikle, Server Logs panelinde `Cache-Control: public` + `X-Cache: HIT` sızıntısını yakala ve kişisel rotayı `private, no-store` ile izole et.",
  },
  miniApp: {
    appName: "FinTrack Hesabım",
    urlBar: "https://fintrack.app/api/me",
    promptLabel: "Giriş Yapan Kullanıcı: Ahmet (usr_ahmet)",
    sampleInput: "GET /api/me (Cookie: session=ahmet_token)",
    actionButtonLabel: "Profilimi Getir",
    brokenOutput: {
      statusBadge: "200 OK (X-Cache: HIT) — BAŞKASININ PROFİLİ DÖNDÜ!",
      text: "Kullanıcı: Zeynep Kaya | E-posta: zeynep@sirket.com | IBAN: TR48...",
      subtext:
        "Ahmet kendi oturumuyla istek attı ama Edge CDN, 10 saniye önce önbelleğe aldığı Zeynep'in yanıtını Ahmet'e verdi!",
    },
    fixedOutput: {
      statusBadge: "200 OK (private, no-store) — Kendi Profilin Döndü",
      text: "Kullanıcı: Ahmet Demir | E-posta: ahmet@mail.com",
      subtext:
        "`Cache-Control: private, no-store` sayesinde Edge CDN bu rotayı asla paylaşmıyor; her kullanıcı sadece kendi oturum verisini alıyor.",
    },
  },
  brokenFlow: {
    nodes: [
      { id: "browser", label: "Ahmet (usr_ahmet)", sublabel: "GET /api/me", layer: "client", x: 18, y: 50, health: "warning", badge: "AHMET OTURUMU", inspector: { summary: "Ahmet kendi profilini istiyor.", environment: "Browser" } },
      { id: "cdn", label: "Edge CDN Cache", sublabel: "public, s-maxage=300", layer: "edge", x: 52, y: 50, health: "danger", badge: "X-CACHE: HIT (ZEYNEP!)", inspector: { summary: "CDN, 10 sn önce Zeynep için üretilen JSON'ı ortak kasada saklayıp Ahmet'e verdi!", environment: "Edge CDN" } },
      { id: "api", label: "Origin Server", sublabel: "ATLANDI", layer: "server", x: 84, y: 50, health: "neutral", badge: "HİÇ UĞRAMADI", inspector: { summary: "İstek sunucuya bile gitmeden CDN'den yanlış yanıt döndü.", environment: "Node.js" } },
    ],
    edges: [
      { id: "e1", from: "browser", to: "cdn", label: "GET /api/me (Ahmet)", protocol: "HTTPS", status: "warning", sequence: 1 },
      { id: "e2", from: "cdn", to: "browser", label: "Zeynep'in Verisi (Cache HIT!)", protocol: "DATA LEAK", status: "danger", sequence: 2 },
    ],
  },
  fixedFlow: {
    nodes: [
      { id: "browser", label: "Ahmet (usr_ahmet)", sublabel: "GET /api/me", layer: "client", x: 18, y: 50, health: "secure", badge: "AHMET", inspector: { summary: "Ahmet kendi profilini aldı.", environment: "Browser" } },
      { id: "cdn", label: "Edge CDN", sublabel: "private, no-store (BYPASS)", layer: "edge", x: 52, y: 50, health: "secure", badge: "CACHE BYPASS", inspector: { summary: "CDN kişisel rotayı asla önbelleklemedi.", environment: "Edge CDN" } },
      { id: "api", label: "Origin Server", sublabel: "session → usr_ahmet", layer: "server", x: 84, y: 50, health: "secure", badge: "200 OK", inspector: { summary: "Sunucu oturumu doğrulayıp Ahmet'in verisini döndü.", environment: "Node.js" } },
    ],
    edges: [
      { id: "e1f", from: "browser", to: "cdn", label: "GET /api/me", protocol: "HTTPS", status: "secure", sequence: 1 },
      { id: "e2f", from: "cdn", to: "api", label: "Pass-Through (no-store)", protocol: "HTTPS", status: "secure", sequence: 2 },
    ],
  },
  brokenDevTools: {
    network: [
      {
        id: "req-cdn-leak",
        method: "GET",
        url: "https://fintrack.app/api/me",
        domain: "fintrack.app",
        path: "/api/me",
        status: 200,
        statusText: "OK (X-Cache: HIT — Yanlış Kullanıcı!)",
        durationMs: 11,
        size: "420 B",
        initiator: "ProfileHeader.tsx:9",
        riskTag: "SIZINTI",
        requestHeaders: [
          {
            key: "Edge-Cache-Diagnosis",
            value: "Cache-Control: public, s-maxage=300 → X-Cache: HIT (Zeynep'in yanıtı Ahmet'e verildi!)",
            isEvidence: true,
            evidenceHint: "Kişisel /api/me rotasında `public, s-maxage=300` yüzünden CDN başkasına ait profili döndü! Tıkla.",
          },
          { key: "Cookie", value: "session=ahmet_token" },
        ],
        responseHeaders: [
          { key: "Cache-Control", value: "public, s-maxage=300" },
          { key: "X-Cache", value: "HIT" },
        ],
        responseBody: JSON.stringify(
          { userId: "usr_zeynep", name: "Zeynep Kaya", email: "zeynep@sirket.com", iban: "TR48..." },
          null,
          2
        ),
      },
    ],
    console: [
      { id: "c1", level: "error", timestamp: "17:40:12", source: "EdgeAudit", message: "CRITICAL: /api/me returned cached payload for usr_zeynep to session usr_ahmet!" },
    ],
    sources: [
      {
        id: "src-cache-broken",
        path: "src/app/api/me/route.ts",
        language: "ts",
        runtimeBadge: "Server Route (Gizli)",
        lines: [
          { lineNumber: 1, code: "const profile = await getProfileForSession(req);", highlight: "neutral" },
          { lineNumber: 2, code: "return NextResponse.json(profile, {", highlight: "neutral" },
          {
            lineNumber: 3,
            code: '  headers: { "Cache-Control": "public, s-maxage=300" }, // 🚨 KİŞİSEL VERİDE PUBLIC CACHE!',
            highlight: "danger",
            isEvidence: true,
          },
          { lineNumber: 4, code: "});", highlight: "neutral" },
        ],
      },
    ],
  },
  fixedDevTools: {
    network: [
      {
        id: "req-cdn-safe",
        method: "GET",
        url: "https://fintrack.app/api/me",
        domain: "fintrack.app",
        path: "/api/me",
        status: 200,
        statusText: "OK (Cache Bypass)",
        durationMs: 42,
        size: "380 B",
        initiator: "ProfileHeader.tsx:9",
        riskTag: "GÜVENLİ",
        requestHeaders: [{ key: "Cookie", value: "session=ahmet_token" }],
        responseHeaders: [
          { key: "Cache-Control", value: "private, no-store" },
          { key: "X-Cache", value: "BYPASS" },
        ],
        responseBody: JSON.stringify(
          { userId: "usr_ahmet", name: "Ahmet Demir", email: "ahmet@mail.com" },
          null,
          2
        ),
      },
    ],
    console: [
      { id: "c2", level: "info", timestamp: "17:42:01", source: "EdgeAudit", message: "Verified: /api/me uses private, no-store (zero cross-user cache leak)." },
    ],
    sources: [
      {
        id: "src-cache-fixed",
        path: "src/app/api/me/route.ts",
        language: "ts",
        runtimeBadge: "Server Route (Gizli)",
        lines: [
          { lineNumber: 1, code: "const profile = await getProfileForSession(req);", highlight: "neutral" },
          { lineNumber: 2, code: 'return NextResponse.json(profile, { headers: { "Cache-Control": "private, no-store" } });', highlight: "secure" },
        ],
      },
    ],
  },
  evidencePrompt: {
    instruction:
      "Alttaki Server Logs panelinde kişisel `/api/me` rotasında `Cache-Control: public, s-maxage=300` gösteren kırmızı kanıt satırına tıkla.",
    successTitle: "Kanıt Yakalandı: Kişisel Rotada Ortak CDN Cache Sızıntısı",
    successDetail:
      "`public, s-maxage=300` başlığı CDN'e 'bu yanıtı tüm kullanıcılarla paylaş' emri verir ve hesaplar arası veri sızıntısına yol açar.",
    foundLabel: "Cache-Control: public, s-maxage=300 on /api/me",
  },
  fixOptions: [
    {
      id: "fix-shorter-ttl",
      title: "s-maxage=300 yerine s-maxage=10 yap",
      subtitle: "Süreyi 10 saniyeye indir.",
      badge: "Hâlâ Sızdırır!",
      isCorrect: false,
      codePreview: `"Cache-Control": "public, s-maxage=10"`,
      wrongFeedback: "10 saniye içinde aynı anda giren yüzlerce kullanıcı birbirinin profilini görmeye devam eder!",
    },
    {
      id: "fix-private-no-store",
      title: "Kişisel rotada `Cache-Control: private, no-store` kullan; `public` cache'i sadece genel katalogda tut",
      subtitle: "Oturum bazlı tüm yanıtları ortak CDN önbelleğinden tamamen çıkar.",
      badge: "Mimari Çözüm",
      isCorrect: true,
      codePreview: `headers: { "Cache-Control": "private, no-store" }`,
      correctFeedback: "Mükemmel! Kişisel veriler artık asla ortak CDN'de saklanmıyor.",
    },
  ],
  directAiChallenge: {
    question: "Adım 4 — AI'a Doğru Görevi Ver",
    subtitle: "CDN önbellekleme performansını alırken veri sızıntısını önlemek için AI'a hangi kuralı verirsin?",
    options: [
      {
        id: "ai-cache-all",
        label: "Her Şeyi Cache'le",
        toneBadge: "Tehlikeli",
        promptText: '"next.config içinde tüm /api/* rotalarına public cache ekle, site uçsun."',
        isCorrect: false,
        feedback: "Oturum gerektiren rotalara global public cache koymak kullanıcı hesaplarını birbirine karıştırır!",
      },
      {
        id: "ai-split-cache",
        label: "Public vs Private Cache Sınırı",
        toneBadge: "Mimar Seviyesi",
        promptText:
          '"Oturum/Cookie okuyan tüm kişisel API rotalarında (/api/me, /api/invoices vb.) `Cache-Control: private, no-store` zorunlu kıl. `public, s-maxage` önbelleğini yalnızca herkese aynı dönen anonim katalog rotalarında kullan."',
        isCorrect: true,
        feedback: "Principal Architect seviyesi cache güvenliği!",
      },
    ],
  },
  postMortem: {
    headline: "Cache Altın Kuralı: Cookie Okuyan Rota Asla `public` Cache'lenmez",
    whatWentWrong:
      "Kişisel `/api/me` rotasına `Cache-Control: public, s-maxage=300` yazıldığı için Edge CDN bir kullanıcının profilini diğer kullanıcılara servis etti.",
    architecturalRule:
      "Anonim genel veriler → `public, s-maxage=...`. Oturum/kişisel veriler → mutlaka `private, no-store`.",
    checklist: [
      "Oturum veya kullanıcı verisi döndüren hiçbir rotada `public` veya `s-maxage` kullanma.",
      "Canlıda iki farklı hesapla aynı anda `/api/me` çağırıp `X-Cache: BYPASS` olduğunu doğrula.",
    ],
    aiAuditPrompt: `Projendeki tüm API route ve next.config headers ayarlarını tara: oturum veya kişisel veri döndüren tüm rotalarda Cache-Control: private, no-store olduğundan emin ol.`,
  },
};

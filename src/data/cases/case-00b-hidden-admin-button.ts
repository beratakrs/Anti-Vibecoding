import type { CaseScenario } from "@/types/case";

export const CASE_00B_HIDDEN_ADMIN_BUTTON: CaseScenario = {
  slug: "hidden-admin-button",
  code: "INC-00B",
  number: 0,
  title: "Admin Butonunu Gizledim Sandım",
  tagline: "AI admin butonunu ekranda gizledi ama sunucudaki /api/admin/stats kapısını herkese açık bıraktı.",
  category: "Auth & IDOR",
  treeDomainId: "auth-security",
  difficulty: "Başlangıç",
  xpReward: 60,
  estimatedMinutes: 3,
  availability: "active",
  workbenchType: "server-logs",
  defaultDevToolsTab: "network",
  briefing: {
    context:
      "AI asistanınla SaaS uygulamana bir 'Admin Gelir Paneli' ekledin. AI, normal kullanıcılar görmesin diye arayüzde `if (user.isAdmin)` yazıp butonu sakladı.",
    symptom:
      "Standart bir kullanıcı doğrudan `/api/admin/stats` adresine istek attığında şirketin tüm aylık gelirini ve müşteri listesini görebiliyor!",
    mission:
      "Arayüzde gizli olan admin API'sinin sunucuda neden açık kaldığını F12'de yakala ve yetki kontrolünü sunucuya taşı.",
  },
  miniApp: {
    appName: "SaaS Yönetim Paneli",
    urlBar: "https://saas-app.vercel.app/dashboard",
    promptLabel: "Giriş Yapan Hesap",
    sampleInput: "standart-kullanici@gmail.com (Rol: USER — Admin Değil!)",
    actionButtonLabel: "Gizli /api/admin/stats İsteğini Dene",
    brokenOutput: {
      statusBadge: "200 OK — KRİTİK YETKİ SIZINTISI!",
      text: "Aylık Gelir: $48,900 | Toplam Müşteri: 1,420 | VIP E-postalar: [...]",
      subtext:
        "Buton ekranda gizliydi ama standart kullanıcı doğrudan API'ye istek atınca sunucu tüm şirket verilerini verdi!",
    },
    fixedOutput: {
      statusBadge: "403 Forbidden — Sunucu Erişimi Engelledi",
      text: "Erişim Reddedildi: Bu işlem için Admin yetkisi gereklidir.",
      subtext:
        "Sunucu kullanıcının rolünü kendi oturumundan doğruladı ve admin olmayan isteği kapıdan geri çevirdi.",
    },
  },
  brokenFlow: {
    nodes: [
      {
        id: "browser",
        label: "Normal Kullanıcı",
        sublabel: "Rol: USER (Buton Gizli)",
        layer: "client",
        x: 18,
        y: 50,
        health: "warning",
        badge: "DIRECT API CALL",
        inspector: {
          summary:
            "Arayüzde Admin butonu gizli olsa bile kullanıcı F12 veya tarayıcı adres çubuğundan doğrudan `/api/admin/stats` adresini çağırabilir.",
          environment: "Browser Runtime",
        },
      },
      {
        id: "nextjs-server",
        label: "Admin API Route",
        sublabel: "/api/admin/stats",
        layer: "server",
        x: 52,
        y: 50,
        health: "danger",
        badge: "YETKİ KONTROLÜ YOK",
        inspector: {
          summary:
            "Sunucu rotası `session.role === 'admin'` kontrolü yapmadan doğrudan veritabanından tüm gelir verilerini çekip döndürüyor!",
          environment: "Node.js Server Route",
          exposedData: ["monthlyRevenue: $48,900", "customerEmails: 1,420 kayıt"],
        },
      },
      {
        id: "db",
        label: "Veritabanı",
        sublabel: "revenue_stats",
        layer: "database",
        x: 84,
        y: 50,
        health: "danger",
        badge: "VERİ SIZDI",
        inspector: {
          summary: "Sunucu sorguyu filtrelemeden tüm şirket özetini dışarı verdi.",
          environment: "PostgreSQL",
        },
      },
    ],
    edges: [
      {
        id: "e-user-api",
        from: "browser",
        to: "nextjs-server",
        label: "GET /api/admin/stats",
        protocol: "HTTPS",
        status: "warning",
        sequence: 1,
      },
      {
        id: "e-api-db",
        from: "nextjs-server",
        to: "db",
        label: "Kontrolsüz SELECT → 200 OK",
        protocol: "SQL",
        status: "danger",
        sequence: 2,
      },
    ],
  },
  fixedFlow: {
    nodes: [
      {
        id: "browser",
        label: "Normal Kullanıcı",
        sublabel: "Rol: USER",
        layer: "client",
        x: 18,
        y: 50,
        health: "neutral",
        badge: "YETKİSİZ İSTEK",
        inspector: {
          summary: "Standart kullanıcı gizli admin API adresini deniyor.",
          environment: "Browser Runtime",
        },
      },
      {
        id: "nextjs-server",
        label: "Admin API Route",
        sublabel: "/api/admin/stats",
        layer: "server",
        x: 52,
        y: 50,
        health: "secure",
        badge: "403 FORBIDDEN",
        inspector: {
          summary:
            "Sunucu önce oturumu ve rolü kontrol etti (`role !== 'admin'`). Veritabanına bile gitmeden 403 Forbidden döndü.",
          environment: "Node.js Server Route",
        },
      },
      {
        id: "db",
        label: "Veritabanı",
        sublabel: "revenue_stats",
        layer: "database",
        x: 84,
        y: 50,
        health: "secure",
        badge: "KORUNDU",
        inspector: {
          summary: "Yetkisiz istek veritabanına hiç ulaşamadı.",
          environment: "PostgreSQL",
        },
      },
    ],
    edges: [
      {
        id: "e-user-blocked",
        from: "browser",
        to: "nextjs-server",
        label: "GET /api/admin/stats → 403",
        protocol: "HTTPS",
        status: "secure",
        sequence: 1,
      },
    ],
  },
  brokenDevTools: {
    network: [
      {
        id: "req-admin-leak",
        method: "GET",
        url: "https://saas-app.vercel.app/api/admin/stats",
        domain: "saas-app.vercel.app",
        path: "/api/admin/stats",
        status: 200,
        statusText: "OK (Yetkisiz Sızıntı!)",
        durationMs: 54,
        size: "2.4 KB",
        initiator: "Browser Address Bar",
        riskTag: "YETKİSİZ",
        requestHeaders: [
          {
            key: "Cookie",
            value: "session=user_role_standard (Admin Değil!)",
            isEvidence: true,
            evidenceHint: "Normal kullanıcı rolüyle /api/admin/stats 200 OK döndü — bu kanıta tıkla!",
          },
        ],
        responseHeaders: [{ key: "content-type", value: "application/json" }],
        responseBody: JSON.stringify(
          {
            monthlyRevenue: 48900,
            totalCustomers: 1420,
            warning: "Normal kullanıcı admin verisini okudu!",
          },
          null,
          2
        ),
      },
    ],
    console: [
      {
        id: "log-admin-1",
        level: "warn",
        timestamp: "15:22:08.112",
        source: "SecurityMonitor",
        message: "UYARI: Standart kullanıcı /api/admin/stats üzerinden 200 OK aldı.",
      },
    ],
    sources: [
      {
        id: "src-admin-route-broken",
        path: "src/app/api/admin/stats/route.ts",
        language: "ts",
        runtimeBadge: "Server Route (Gizli)",
        lines: [
          { lineNumber: 1, code: 'import { NextResponse } from "next/server";', highlight: "neutral" },
          { lineNumber: 2, code: "export async function GET() {", highlight: "neutral" },
          {
            lineNumber: 3,
            code: "  // 🚨 HATA: Kullanıcı giriş yapmış mı veya Admin mi kontrol edilmiyor!",
            highlight: "danger",
            isEvidence: true,
            annotation: "Sunucu tarafında yetki kontrolü eksik!",
          },
          { lineNumber: 4, code: "  const stats = await db.getCompanyRevenue();", highlight: "danger" },
          { lineNumber: 5, code: "  return NextResponse.json(stats);", highlight: "neutral" },
          { lineNumber: 6, code: "}", highlight: "neutral" },
        ],
      },
    ],
  },
  fixedDevTools: {
    network: [
      {
        id: "req-admin-403",
        method: "GET",
        url: "https://saas-app.vercel.app/api/admin/stats",
        domain: "saas-app.vercel.app",
        path: "/api/admin/stats",
        status: 403,
        statusText: "Forbidden",
        durationMs: 19,
        size: "128 B",
        initiator: "Browser Address Bar",
        riskTag: "GÜVENLİ",
        requestHeaders: [{ key: "Cookie", value: "session=user_role_standard" }],
        responseHeaders: [{ key: "content-type", value: "application/json" }],
        responseBody: JSON.stringify(
          { error: "Bu endpoint sadece Admin kullanıcılar içindir." },
          null,
          2
        ),
      },
    ],
    console: [
      {
        id: "log-admin-fixed",
        level: "info",
        timestamp: "15:24:11.004",
        source: "AdminGuard",
        message: "403 Forbidden: Yetkisiz kullanıcı /api/admin/stats kapısından çevrildi.",
      },
    ],
    sources: [
      {
        id: "src-admin-route-fixed",
        path: "src/app/api/admin/stats/route.ts",
        language: "ts",
        runtimeBadge: "Server Route (Gizli)",
        lines: [
          { lineNumber: 1, code: 'import { NextResponse } from "next/server";', highlight: "neutral" },
          { lineNumber: 2, code: "export async function GET() {", highlight: "neutral" },
          {
            lineNumber: 3,
            code: "  const session = await getServerSession();",
            highlight: "secure",
          },
          {
            lineNumber: 4,
            code: '  if (!session || session.user.role !== "admin") {',
            highlight: "secure",
            annotation: "GÜVENLİ: Rol sunucuda doğrulanıyor",
          },
          {
            lineNumber: 5,
            code: '    return NextResponse.json({ error: "Forbidden" }, { status: 403 });',
            highlight: "secure",
          },
          { lineNumber: 6, code: "  }", highlight: "neutral" },
          { lineNumber: 7, code: "  const stats = await db.getCompanyRevenue();", highlight: "neutral" },
          { lineNumber: 8, code: "  return NextResponse.json(stats);", highlight: "neutral" },
          { lineNumber: 9, code: "}", highlight: "neutral" },
        ],
      },
    ],
  },
  evidencePrompt: {
    instruction:
      "F12 Network sekmesinde normal kullanıcıya `200 OK` dönen `/api/admin/stats` satırına (veya Sources'taki korumasız sunucu koduna) tıkla.",
    successTitle: "Kanıt Yakalandı: Sadece Arayüzde Gizlenen Admin Kapısı",
    successDetail:
      "Buton ekranda gizlenmişti ama `/api/admin/stats` sunucu rotasında rol kontrolü olmadığı için herkes şirketin gelirini çekebildi.",
    foundLabel: "GET /api/admin/stats → 200 OK (Role Check Yok)",
  },
  fixOptions: [
    {
      id: "fix-css-hide",
      title: "Admin linkine CSS `display: none` ekle ve URL adını zorlaştır",
      subtitle: "/api/admin/stats yerine /api/gizli-panel-99 yap.",
      badge: "Sahte Güvenlik",
      isCorrect: false,
      codePreview: `// URL adını saklamak güvenlik değildir; JS bundle'da görünür!`,
      wrongFeedback:
        "URL adını değiştirmek sadece kapının tabelasını sökmektir. Kapının kilidi yoksa giren yine veriyi alır.",
    },
    {
      id: "fix-server-role",
      title: "Sunucu rotasında oturumu ve `role === 'admin'` yetkisini doğrula",
      subtitle:
        "Yetkisiz her isteğe veritabanına gitmeden 403 Forbidden döndür.",
      badge: "Mimari Çözüm",
      isCorrect: true,
      codePreview: `const session = await getServerSession();\nif (!session || session.user.role !== "admin") {\n  return NextResponse.json({ error: "Forbidden" }, { status: 403 });\n}`,
      correctFeedback:
        "Doğru karar! Artık arayüzde ne olursa olsun, sunucu kapısı admin olmayan herkesi 403 Forbidden ile engeller.",
    },
    {
      id: "fix-client-flag",
      title: "Tarayıcıdan `isAdmin: false` parametresi gönder",
      subtitle: "Frontend'den rol bilgisini body içine koy.",
      badge: "Tuzak",
      isCorrect: false,
      codePreview: `fetch("/api/admin/stats?isAdmin=true")`,
      wrongFeedback:
        "Kullanıcı tarayıcıdan istediği parametreyi `isAdmin=true` yapıp gönderebilir. Rol her zaman sunucu oturumundan okunmalıdır.",
    },
  ],
  directAiChallenge: {
    question: "Adım 4 — AI'a Doğru Görevi Ver",
    subtitle:
      "AI'a admin panelini gerçek anlamda korumasını nasıl emredersin?",
    options: [
      {
        id: "ai-ui-only",
        label: "Sadece Arayüz Talimatı",
        toneBadge: "Güvensiz",
        promptText: '"Normal kullanıcılar admin butonunu görmesin, gizle."',
        isCorrect: false,
        feedback:
          "Bu sadece arayüzdeki butonu saklar; arka plandaki API kapısı açık kalmaya devam eder.",
      },
      {
        id: "ai-server-guard",
        label: "Sunucu Yetki Spesifikasyonu",
        toneBadge: "Mimar Seviyesi",
        promptText:
          '"/api/admin/* altındaki tüm route handler\'larda sunucu oturumunu (session) doğrula. Kullanıcı yoksa 401, rolü admin değilse 403 Forbidden dön. Client\'tan gelen isAdmin parametrelerine asla güvenme."',
        isCorrect: true,
        feedback:
          "Kusursuz! Hem 401/403 ayrımını hem de sunucu oturumu zorunluluğunu net çizdin.",
      },
      {
        id: "ai-password-alert",
        label: "Tarayıcı Şifresi",
        toneBadge: "Riskli",
        promptText: '"Admin sayfasına girerken JavaScript prompt() ile şifre sor."',
        isCorrect: false,
        feedback:
          "Tarayıcıdaki şifre kaynak kodda açık görünür ve API endpoint'ini korumaz.",
      },
    ],
  },
  postMortem: {
    headline: "Mimari Kural: Arayüzde Gizlemek Güvenlik Değildir",
    whatWentWrong:
      "AI, admin butonunu yalnızca React arayüzünde gizledi ancak `/api/admin/stats` sunucu dosyasına yetki kontrolü koymadı.",
    architecturalRule:
      "Arayüz gizleme yalnızca kullanıcı deneyimi (UX) içindir. Gerçek güvenlik her zaman Sunucu (API Route) ve Veritabanı (RLS) katmanında zorunlu tutulur.",
    checklist: [
      "Her `/api/admin/...` veya hassas endpoint'in ilk 3 satırında sunucu oturum/rol kontrolü olmalı.",
      "Giriş yapmamışa 401 Unauthorized, yetkisi yetmeyene 403 Forbidden dön.",
      "Rol bilgisini asla tarayıcıdan (query/body) değil, sunucu session/veritabanından oku.",
    ],
    aiAuditPrompt: `Projendeki tüm /api/ route handler dosyalarını tara:
1. Admin veya özel kullanıcı verisi döndüren endpoint'lerde server-side oturum ve rol kontrolü var mı denetle.
2. Eksik olanlara 401 (giriş yok) ve 403 (yetki yok) kontrollerini ekle.`,
  },
};

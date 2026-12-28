import type { CaseScenario } from "@/types/case";

export const CASE_04_IDOR_INVOICE: CaseScenario = {
  slug: "idor-invoice-exposure",
  code: "INC-04",
  number: 4,
  title: "Başkasının Faturasını Gören Kullanıcı",
  tagline: "Oturum kontrolü var ama sahiplik kontrolü yok: URL'deki ID'yi 1 artıran herkes başka şirketin faturasını indiriyor.",
  category: "Auth & IDOR",
  treeDomainId: "auth-security",
  difficulty: "Orta",
  xpReward: 220,
  estimatedMinutes: 5,
  availability: "active",
  workbenchType: "server-logs",
  defaultDevToolsTab: "database",
  briefing: {
    context:
      "B2B faturalama uygulaman için AI'a '/api/invoices/[id]' endpoint'i yazdırdın. Başında 'if (!session) return 401' kontrolü olduğu için güvende sandın.",
    symptom:
      "Bir müşteri kendi faturasının linkindeki /api/invoices/1042 sayısını 1043 yapınca rakip firmanın $18.500'lık sözleşme faturasını gördü.",
    mission:
      "İsteği tetikle, F12 > DB / SQL veya Sources sekmesinde eksik sahiplik (ownership) kontrolünü yakala, mimariyi düzelt ve AI'a doğru görevi ver.",
  },
  miniApp: {
    appName: "BillFlow B2B",
    urlBar: "https://billflow.io/api/invoices/1043",
    promptLabel: "Oturum: usr_berat_11 → Hedef URL: /api/invoices/1043",
    sampleInput:
      "Giriş yapan kullanıcı (usr_berat_11) kendi faturası (1042) yerine URL parametresini 1043 yaparak GET isteği gönderiyor.",
    actionButtonLabel: "Fatura #1043'ü Çek",
    brokenOutput: {
      statusBadge: "200 OK — IDOR Güvenlik Açığı (Başkasının Faturası!)",
      text: "Fatura #1043 · Sahibi: usr_acme_99 · Tutar: $18,500 · Vergi No: 99812031",
      subtext:
        "Endpoint sadece 'giriş yapmış mı?' (Authentication) kontrolü yaptı; 'bu faturanın sahibi mi?' (Authorization) kontrolünü unuttu!",
    },
    fixedOutput: {
      statusBadge: "404 Not Found — Yetkisiz Erişim Engellendi",
      text: '{ "error": "Fatura bulunamadı" }',
      subtext:
        "Sorgu artık WHERE id = $1 AND user_id = session.user.id ile kilitli. Başka kullanıcının kaydına erişim sunucu katmanında kesildi.",
    },
  },
  brokenFlow: {
    nodes: [
      {
        id: "browser",
        label: "Girişli Kullanıcı (usr_berat_11)",
        sublabel: "GET /api/invoices/1043",
        layer: "client",
        x: 16,
        y: 50,
        health: "warning",
        badge: "ID MANİPÜLASYONU",
        inspector: {
          summary:
            "Kullanıcı geçerli bir oturum çerezine (session) sahip, ancak URL'deki fatura ID'sini tahmin ederek 1043 yaptı.",
          environment: "Browser",
        },
      },
      {
        id: "api-route",
        label: "API Route Handler",
        sublabel: "app/api/invoices/[id]/route.ts",
        layer: "server",
        x: 50,
        y: 50,
        health: "danger",
        badge: "OWNERSHIP CHECK YOK",
        inspector: {
          summary:
            "if (!session) kontrolü geçti ama fatura sahibinin session.user.id ile eşleşip eşleşmediği kontrol edilmedi (IDOR açığı).",
          environment: "Server Runtime",
          exposedData: ["Authentication: ✓", "Authorization (Ownership): ✗"],
        },
      },
      {
        id: "postgres",
        label: "PostgreSQL DB",
        sublabel: "WHERE id = 1043 (user_id YOK)",
        layer: "database",
        x: 84,
        y: 50,
        health: "danger",
        badge: "BAŞKASININ FATURASI",
        inspector: {
          summary:
            "Veritabanı sadece id = 1043 koşuluna baktı ve usr_acme_99 kullanıcısına ait gizli faturayı sunucuya teslim etti.",
          environment: "PostgreSQL",
        },
      },
    ],
    edges: [
      {
        id: "e-idor-1",
        from: "browser",
        to: "api-route",
        label: "GET /api/invoices/1043 (Session ✓)",
        status: "warning",
        sequence: 1,
      },
      {
        id: "e-idor-2",
        from: "api-route",
        to: "postgres",
        label: "SELECT ... WHERE id = 1043",
        status: "danger",
        sequence: 2,
      },
    ],
  },
  fixedFlow: {
    nodes: [
      {
        id: "browser",
        label: "Girişli Kullanıcı (usr_berat_11)",
        sublabel: "GET /api/invoices/1043",
        layer: "client",
        x: 16,
        y: 50,
        health: "secure",
        badge: "404 ENGELLENDİ",
        inspector: {
          summary:
            "Saldırgan ID'yi 1043 yapsa bile sunucu 404 döndü; hem veri sızmadı hem de 1043 ID'li faturanın varlığı bile ifşa edilmedi.",
          environment: "Browser",
        },
      },
      {
        id: "api-route",
        label: "API Route Handler",
        sublabel: "id = $1 AND user_id = session.id",
        layer: "server",
        x: 50,
        y: 50,
        health: "secure",
        badge: "OWNERSHIP KİLİTLİ",
        inspector: {
          summary:
            "Sunucu her kaynak erişiminde oturumdaki kullanıcı ID'sini sorgu koşuluna (WHERE user_id = session.user.id) zorunlu olarak ekliyor.",
          environment: "Server Runtime",
        },
      },
      {
        id: "postgres",
        label: "PostgreSQL DB",
        sublabel: "0 Satır Döndü (Güvenli)",
        layer: "database",
        x: 84,
        y: 50,
        health: "secure",
        badge: "İZOLASYON SAĞLANDI",
        inspector: {
          summary:
            "id = 1043 AND user_id = 'usr_berat_11' eşleşmediği için 0 satır döndü.",
          environment: "PostgreSQL",
        },
      },
    ],
    edges: [
      {
        id: "e-idor-ok-1",
        from: "browser",
        to: "api-route",
        label: "GET /api/invoices/1043",
        status: "secure",
        sequence: 1,
      },
      {
        id: "e-idor-ok-2",
        from: "api-route",
        to: "postgres",
        label: "WHERE id = 1043 AND user_id = usr_berat_11",
        status: "secure",
        sequence: 2,
      },
    ],
  },
  brokenDevTools: {
    network: [
      {
        id: "idor-req-1",
        method: "GET",
        url: "https://billflow.io/api/invoices/1043",
        domain: "billflow.io",
        path: "/api/invoices/1043",
        status: 200,
        statusText: "OK",
        durationMs: 49,
        size: "1.1 kB",
        initiator: "browser",
        riskTag: "YETKİSİZ",
        requestHeaders: [
          { key: "Cookie", value: "session_user=usr_berat_11" },
          { key: "Accept", value: "application/json" },
        ],
        responseHeaders: [{ key: "Content-Type", value: "application/json" }],
        responseBody: JSON.stringify(
          {
            id: 1043,
            owner_id: "usr_acme_99",
            company: "Acme Corp",
            amount: "$18,500",
          },
          null,
          2
        ),
      },
    ],
    console: [
      {
        id: "idor-log-1",
        level: "warn",
        timestamp: "19:38:04.112",
        source: "AuthAuditor",
        message:
          "IDOR Uyarısı: usr_berat_11 oturumu, usr_acme_99 kullanıcısına ait #1043 faturasını 200 OK ile çekti!",
      },
    ],
    sources: [
      {
        id: "src-idor-route",
        path: "src/app/api/invoices/[id]/route.ts",
        language: "ts",
        runtimeBadge: "Server Route (Gizli)",
        lines: [
          { lineNumber: 1, code: "export async function GET(req: Request, { params }: Ctx) {", highlight: "neutral" },
          { lineNumber: 2, code: "  const session = await getSession();", highlight: "neutral" },
          { lineNumber: 3, code: "  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });", highlight: "neutral" },
          {
            lineNumber: 4,
            code: '  const invoice = await db.query("SELECT * FROM invoices WHERE id = $1", [params.id]);',
            highlight: "danger",
            isEvidence: true,
            annotation: "IDOR AÇIĞI: AND user_id = session.user.id filtresi yok!",
          },
          { lineNumber: 5, code: "  return NextResponse.json(invoice);", highlight: "neutral" },
          { lineNumber: 6, code: "}", highlight: "neutral" },
        ],
      },
    ],
    database: {
      tableName: "public.invoices",
      rlsEnabled: false,
      activePolicy: null,
      policyStatus: "missing",
      executedSql: "SELECT id, owner_id, company, amount FROM invoices WHERE id = 1043;",
      durationMs: 3,
      rowsReturned: 1,
      actorContext: "session.user.id = 'usr_berat_11'",
      columns: ["id", "owner_id", "company", "amount"],
      policyWarning:
        "Sorguda WHERE owner_id = session.user.id yok! Oturumdaki kullanıcı (usr_berat_11) ile dönen satırın sahibi (usr_acme_99) farklı.",
      isPolicyEvidence: true,
      rows: [
        {
          id: "inv-1043",
          values: ["1043", "usr_acme_99", "Acme Corp", "$18,500"],
          highlight: "danger",
          isEvidence: true,
          evidenceLabel: "Sahibi farklı (IDOR)!",
        },
      ],
    },
  },
  fixedDevTools: {
    network: [
      {
        id: "idor-req-ok",
        method: "GET",
        url: "https://billflow.io/api/invoices/1043",
        domain: "billflow.io",
        path: "/api/invoices/1043",
        status: 404,
        statusText: "Not Found",
        durationMs: 31,
        size: "0.2 kB",
        initiator: "browser",
        riskTag: "GÜVENLİ",
        requestHeaders: [{ key: "Cookie", value: "session_user=usr_berat_11" }],
        responseHeaders: [{ key: "Content-Type", value: "application/json" }],
        responseBody: JSON.stringify({ error: "Fatura bulunamadı" }, null, 2),
      },
    ],
    console: [
      {
        id: "idor-log-ok",
        level: "info",
        timestamp: "19:39:11.008",
        source: "AuthAuditor",
        message: "Doğrulandı: Sahiplik kontrolü yetkisiz fatura erişimini 404 ile engelledi.",
      },
    ],
    sources: [
      {
        id: "src-idor-fixed",
        path: "src/app/api/invoices/[id]/route.ts",
        language: "ts",
        runtimeBadge: "Server Route (Gizli)",
        lines: [
          { lineNumber: 1, code: "export async function GET(req: Request, { params }: Ctx) {", highlight: "neutral" },
          { lineNumber: 2, code: "  const session = await getSession();", highlight: "neutral" },
          { lineNumber: 3, code: "  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });", highlight: "neutral" },
          {
            lineNumber: 4,
            code: '  const invoice = await db.query("SELECT * FROM invoices WHERE id = $1 AND owner_id = $2", [params.id, session.user.id]);',
            highlight: "secure",
            annotation: "GÜVENLİ: Hem ID hem oturum sahibi zorunlu",
          },
          { lineNumber: 5, code: "  if (!invoice) return NextResponse.json({ error: 'Not found' }, { status: 404 });", highlight: "secure" },
          { lineNumber: 6, code: "  return NextResponse.json(invoice);", highlight: "neutral" },
          { lineNumber: 7, code: "}", highlight: "neutral" },
        ],
      },
    ],
    database: {
      tableName: "public.invoices",
      rlsEnabled: true,
      activePolicy: "WHERE id = $1 AND owner_id = session.user.id",
      policyStatus: "secure",
      executedSql:
        "SELECT id, owner_id, company, amount FROM invoices WHERE id = 1043 AND owner_id = 'usr_berat_11';",
      durationMs: 2,
      rowsReturned: 0,
      actorContext: "session.user.id = 'usr_berat_11'",
      columns: ["id", "owner_id", "company", "amount"],
      rows: [],
    },
  },
  evidencePrompt: {
    instruction:
      "F12 DevTools'ta DB / SQL sekmesindeki farklı sahip (usr_acme_99) satırına veya Sources sekmesindeki eksik WHERE koşuluna tıkla.",
    successTitle: "Kanıt Yakalandı: IDOR (Insecure Direct Object Reference)",
    successDetail:
      "Route handler giriş kontrolü yapmış ama fatura sahibinin session.user.id ile eşleştiğini doğrulamamış.",
    foundLabel: "WHERE id = 1043 (owner_id kontrolü yok → usr_acme_99 sızdı)",
  },
  fixOptions: [
    {
      id: "fix-uuid-only",
      title: "Fatura ID'lerini 1042 yerine rastgele UUID yap (yetki kontrolü ekleme)",
      subtitle: "Tahmin edilmesi zor ID kullanarak linkleri gizle.",
      badge: "Yetersiz Savunma",
      isCorrect: false,
      codePreview: `// /api/invoices/9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d\n// Ama owner_id kontrolü hâlâ yok!`,
      wrongFeedback:
        "UUID tahmin etmeyi zorlaştırır ama yetkilendirme yerine geçmez! Link bir log'dan veya paylaşımdan sızarsa herkes yine faturayı açabilir.",
    },
    {
      id: "fix-ownership-check",
      title: "Sorguyu WHERE id = $1 AND owner_id = session.user.id ile kilitle",
      subtitle:
        "Sunucu rotasında kaynak sahipliğini doğrula; eşleşmezse 404 dön (ek olarak UUID + RLS kullan).",
      badge: "Mimari Çözüm",
      isCorrect: true,
      codePreview: `const inv = await db.query(\n  "SELECT * FROM invoices WHERE id = $1 AND owner_id = $2",\n  [params.id, session.user.id]\n);\nif (!inv) return NextResponse.json({ error: "Not found" }, { status: 404 });`,
      correctFeedback:
        "Mükemmel! Authentication (kimsin?) ile Authorization (buna yetkin var mı?) ayrımını sunucu katmanında doğru kurdun.",
    },
    {
      id: "fix-body-userid",
      title: "Frontend'den body içinde userId gönder, sunucuda ona göre filtrele",
      subtitle: "İstemciden gelen req.body.userId ile eşleşme kontrolü yap.",
      badge: "Kritik Tuzak",
      isCorrect: false,
      codePreview: `const { userId } = await req.json();\n// Saldırgan body'ye userId: "usr_acme_99" yazabilir!`,
      wrongFeedback:
        "Asla istemciden gelen userId'ye güvenme! Saldırgan cURL ile body'ye başkasının userId'sini yazıp geçer. Kimlik sadece sunucudaki session/JWT'den alınır.",
    },
  ],
  directAiChallenge: {
    question: "Adım 4 — AI'a Doğru Görevi Ver",
    subtitle:
      "Tüm API rotalarında IDOR açığını kökten kapatmak için AI'a hangi denetim talimatını verirsin?",
    options: [
      {
        id: "idor-ai-weak",
        label: "Sadece Login Kontrolü",
        toneBadge: "Eksik",
        promptText: '"Tüm /api/invoices rotalarına kullanıcı giriş yapmış mı kontrolü ekle."',
        isCorrect: false,
        feedback:
          "Giriş yapmış olmak (Authentication) başkasının faturasını görmeyi engellemez; sahiplik kontrolü (Authorization) şarttır.",
      },
      {
        id: "idor-ai-spec",
        label: "Sahiplik & Yetki Spesifikasyonu",
        toneBadge: "Mimar Seviyesi",
        promptText:
          '"Tüm dinamik [id] API rotalarını (GET/PATCH/DELETE) tara. Kullanıcı kimliğini asla request body/queryden alma; yalnızca sunucudaki session.user.id değerini kullan ve her DB sorgusuna AND owner_id = session.user.id koşulu ekleyip eşleşmezse 404 dön."',
        isCorrect: true,
        feedback:
          "Tam bir Senior/Mimar talimatı! Hem IDOR'u kapattın hem de body'den sahte userId alma tuzağını baştan yasakladın.",
      },
      {
        id: "idor-ai-frontend",
        label: "Frontend Gizleme",
        toneBadge: "Güvensiz",
        promptText: '"Kullanıcı arayüzünde sadece kendi faturalarına tıklayabilsin, diğer butonları gizle."',
        isCorrect: false,
        feedback:
          "Butonu gizlemek URL'ye elle /api/invoices/1043 yazılmasını engellemez.",
      },
    ],
  },
  postMortem: {
    headline: "Mimari Kural #4: Giriş Yapmış Olmak (AuthN) ≠ Yetkili Olmak (AuthZ)",
    whatWentWrong:
      "AI, endpoint'in başına sadece 'if (!session)' koydu ama veritabanından çekilen kaydın oturumdaki kullanıcıya ait olup olmadığını kontrol etmedi.",
    architecturalRule:
      "Tekil kaynak döndüren, güncelleyen veya silen her endpoint (GET/PATCH/DELETE /api/resource/[id]) sunucudaki session.user.id ile sahiplik doğrulaması (ownership check) yapmak zorundadır.",
    checklist: [
      "Kullanıcı ID'sini asla req.body, query string veya URL parametresinden güvenerek alma; yalnızca sunucu session/JWT'sinden oku.",
      "Sadece GET değil, PATCH ve DELETE rotalarında da AND owner_id = session.user.id kuralını zorunlu kıl.",
      "Tahmin edilebilir artan sayılar (1042, 1043) yerine UUID kullanmak ek savunma katmanıdır ama asla ownership check yerine geçmez.",
    ],
    aiAuditPrompt: `Projendeki tüm dinamik API rotalarını (/api/**/[id]/route.ts) ve Server Action'ları IDOR açısından denetle:
1. Sadece session varlığına bakıp kaynak sahipliğini (owner_id / user_id) kontrol etmeyen tüm sorguları listele.
2. Her GET, PATCH, PUT, DELETE sorgusuna sunucu session'ından gelen user_id eşleşmesini ekle.
3. Eşleşmeyen durumlarda kaynağın varlığını ifşa etmeden 404 (veya 403) döndür.`,
  },
};

import type { CaseScenario } from "@/types/case";

export const CASE_11_SQL_INJECTION: CaseScenario = {
  slug: "sql-injection-login-bypass",
  code: "INC-11",
  number: 11,
  title: "Tek Tırnakla Admin Oldular (SQL Injection)",
  tagline: "AI raw SQL sorgusunu string birleştirme ile yazdı; `' OR '1'='1` yazan herkes şifresiz admin hesabına girdi.",
  category: "Veritabanı & RLS",
  treeDomainId: "database-rls",
  difficulty: "Orta",
  xpReward: 240,
  estimatedMinutes: 5,
  availability: "active",
  workbenchType: "sql-studio",
  defaultDevToolsTab: "database",
  briefing: {
    context:
      "AI'a hızlıca özel bir 'Müşteri Arama / Giriş' sorgusu yazdırdın. AI, parametreli sorgu yerine doğrudan `` `WHERE email = '${email}'` `` kullandı.",
    symptom:
      "Bir ziyaretçi e-posta kutusuna `' OR '1'='1` yazdığında şifresiz olarak ilk Admin hesabı döndü!",
    mission:
      "Olayı tetikle, SQL Studio'da enjekte edilen sorgu satırını yakala ve parametreli sorguya (`$1`) geçir.",
  },
  miniApp: {
    appName: "CRM Portal Girişi",
    urlBar: "https://crm-portal.app/login",
    promptLabel: "Girilen E-posta Alanı",
    sampleInput: "' OR '1'='1 --",
    actionButtonLabel: "Giriş Sorgusunu Çalıştır",
    brokenOutput: {
      statusBadge: "200 OK — ŞİFRESİZ ADMİN GİRİŞİ!",
      text: "Hoş geldin admin@company.com (Rol: SUPER_ADMIN)",
      subtext:
        "Kullanıcı girdisi doğrudan SQL metnine yapıştırıldığı için `'1'='1'` koşulu tüm tabloyu eşleştirdi!",
    },
    fixedOutput: {
      statusBadge: "401 Unauthorized — Saldırı Etkisizleştirildi",
      text: "Geçersiz e-posta veya şifre.",
      subtext:
        "Parametreli sorgu (`$1`) sayesinde `' OR '1'='1` metni SQL komutu değil düz yazı olarak arandı ve 0 satır döndü.",
    },
  },
  brokenFlow: {
    nodes: [
      {
        id: "browser",
        label: "Saldırgan",
        sublabel: "' OR '1'='1 --",
        layer: "client",
        x: 18,
        y: 50,
        health: "warning",
        badge: "SQLi PAYLOAD",
        inspector: { summary: "E-posta kutusuna tek tırnak ve OR koşulu yazıldı.", environment: "Browser" },
      },
      {
        id: "api",
        label: "Login API",
        sublabel: "String Birleştirme!",
        layer: "server",
        x: 52,
        y: 50,
        health: "danger",
        badge: "TEMİZLENMEMİŞ SQL",
        inspector: { summary: "Girdi doğrudan SQL string'ine yapıştırıldı.", environment: "Node.js API" },
      },
      {
        id: "db",
        label: "PostgreSQL",
        sublabel: "users tablosu",
        layer: "database",
        x: 84,
        y: 50,
        health: "danger",
        badge: "ADMİN DÖNDÜ!",
        inspector: { summary: "'1'='1' her zaman true olduğu için ilk Admin satırı döndü.", environment: "PostgreSQL" },
      },
    ],
    edges: [
      { id: "e1", from: "browser", to: "api", label: "email: ' OR '1'='1", protocol: "HTTPS", status: "warning", sequence: 1 },
      { id: "e2", from: "api", to: "db", label: "SELECT ... OR '1'='1'", protocol: "SQL Injection", status: "danger", sequence: 2 },
    ],
  },
  fixedFlow: {
    nodes: [
      {
        id: "browser",
        label: "Saldırgan",
        sublabel: "' OR '1'='1 --",
        layer: "client",
        x: 18,
        y: 50,
        health: "neutral",
        badge: "ENGELLEDİ",
        inspector: { summary: "Aynı saldırı tekrar denendi.", environment: "Browser" },
      },
      {
        id: "api",
        label: "Login API",
        sublabel: "Parametreli ($1)",
        layer: "server",
        x: 52,
        y: 50,
        health: "secure",
        badge: "PREPARED STMT",
        inspector: { summary: "Girdi `$1` parametresiyle ayrı iletildi.", environment: "Node.js API" },
      },
      {
        id: "db",
        label: "PostgreSQL",
        sublabel: "0 Satır Döndü",
        layer: "database",
        x: 84,
        y: 50,
        health: "secure",
        badge: "GÜVENLİ",
        inspector: { summary: "Saldırı düz metin olarak arandı, eşleşme yok.", environment: "PostgreSQL" },
      },
    ],
    edges: [
      { id: "e1f", from: "browser", to: "api", label: "POST /api/login", protocol: "HTTPS", status: "secure", sequence: 1 },
      { id: "e2f", from: "api", to: "db", label: "WHERE email = $1 → 0 rows", protocol: "Parameterized SQL", status: "secure", sequence: 2 },
    ],
  },
  brokenDevTools: {
    network: [],
    console: [],
    database: {
      tableName: "users",
      rlsEnabled: true,
      activePolicy: "Server Query (String Interpolation!)",
      policyStatus: "permissive",
      executedSql: "SELECT id, email, role FROM users WHERE email = '' OR '1'='1' --' LIMIT 1;",
      durationMs: 14,
      rowsReturned: 1,
      actorContext: "Anonim Giriş İsteği",
      columns: ["id", "email", "role"],
      rows: [
        {
          id: "r-admin",
          values: ["usr_001", "admin@company.com", "SUPER_ADMIN"],
          highlight: "danger",
          isEvidence: true,
          evidenceLabel: "SQL Injection ile Şifresiz Döndü!",
        },
      ],
      policyWarning: "KRİTİK: Kullanıcı girdisi string birleştirme ile SQL komutuna dönüştü!",
      isPolicyEvidence: true,
    },
    sources: [
      {
        id: "src-sqli-broken",
        path: "src/app/api/login/route.ts",
        language: "ts",
        runtimeBadge: "Server Route (Gizli)",
        lines: [
          { lineNumber: 1, code: "const { email } = await req.json();", highlight: "neutral" },
          {
            lineNumber: 2,
            code: "const sql = `SELECT * FROM users WHERE email = '${email}' LIMIT 1`;",
            highlight: "danger",
            isEvidence: true,
            annotation: "SQL INJECTION: Backtick ile doğrudan birleştirme!",
          },
          { lineNumber: 3, code: "const user = await db.query(sql);", highlight: "danger" },
        ],
      },
    ],
  },
  fixedDevTools: {
    network: [],
    console: [],
    database: {
      tableName: "users",
      rlsEnabled: true,
      activePolicy: "Parameterized Prepared Statement ($1)",
      policyStatus: "secure",
      executedSql: 'SELECT id, email, role FROM users WHERE email = $1 LIMIT 1;  -- $1 = "\' OR \'1\'=\'1 --"',
      durationMs: 6,
      rowsReturned: 0,
      actorContext: "Anonim Giriş İsteği",
      columns: ["id", "email", "role"],
      rows: [],
    },
    sources: [
      {
        id: "src-sqli-fixed",
        path: "src/app/api/login/route.ts",
        language: "ts",
        runtimeBadge: "Server Route (Gizli)",
        lines: [
          { lineNumber: 1, code: "const { email } = await req.json();", highlight: "neutral" },
          {
            lineNumber: 2,
            code: 'const user = await db.query("SELECT * FROM users WHERE email = $1 LIMIT 1", [email]);',
            highlight: "secure",
            annotation: "GÜVENLİ: $1 parametreli sorgu",
          },
        ],
      },
    ],
  },
  evidencePrompt: {
    instruction:
      "Alttaki SQL Studio panelinde `OR '1'='1'` ile dönen kırmızı Admin satırına veya kırmızı SQL uyarısına tıkla.",
    successTitle: "Kanıt Yakalandı: String Birleştirme ile SQL Injection",
    successDetail:
      "E-posta girdisi doğrudan SQL metnine eklendiği için tek tırnak sorgunun yapısını kırdı ve Admin kaydını döndü.",
    foundLabel: "WHERE email = '' OR '1'='1' → SUPER_ADMIN",
  },
  fixOptions: [
    {
      id: "fix-strip-quotes",
      title: "Frontend'de input içinden `'` tırnak işaretini sil",
      subtitle: "Tarayıcıda basit replace() yap.",
      badge: "Aşılabilir",
      isCorrect: false,
      codePreview: `email.replace("'", "") // cURL ile sunucuya direkt atlanabilir!`,
      wrongFeedback: "Frontend temizliği cURL ile 1 saniyede atlanır; savunma veritabanı sorgu katmanında olmalıdır.",
    },
    {
      id: "fix-parameterized",
      title: "Parametreli sorgu (`$1`) veya ORM/Supabase Client kullan",
      subtitle: "SQL komutu ile kullanıcı verisini tamamen ayır.",
      badge: "Mimari Çözüm",
      isCorrect: true,
      codePreview: `await db.query("SELECT * FROM users WHERE email = $1 LIMIT 1", [email]);`,
      correctFeedback: "Mükemmel! Parametreli sorgu SQL Injection'ı kökten ve %100 engeller.",
    },
  ],
  directAiChallenge: {
    question: "Adım 4 — AI'a Doğru Görevi Ver",
    subtitle: "Tüm projede SQL Injection riskini sıfırlamak için AI'a ne emredersin?",
    options: [
      {
        id: "ai-vague",
        label: "Belirsiz İstek",
        toneBadge: "Zayıf",
        promptText: '"Login kutusuna garip karakterler yazılmasın."',
        isCorrect: false,
        feedback: "Kara liste karakter filtresi yetersizdir; parametreli sorgu zorunlu olmalıdır.",
      },
      {
        id: "ai-param-spec",
        label: "Parametreli Sorgu Spesifikasyonu",
        toneBadge: "Mimar Seviyesi",
        promptText:
          '"Projede template literal (${...}) ile oluşturulmuş tüm raw SQL sorgularını kaldır. Hepsini parametreli prepared statement ($1, $2) veya Supabase/Prisma query builder ile değiştir."',
        isCorrect: true,
        feedback: "Kesin ve profesyonel mimari talimat!",
      },
    ],
  },
  postMortem: {
    headline: "SQL Altın Kuralı: Veri Asla SQL Metnine Yapıştırılmaz",
    whatWentWrong:
      "AI `WHERE email = '${email}'` şeklinde string interpolation kullandı ve tek tırnak sorguyu kırdı.",
    architecturalRule:
      "Her SQL sorgusu parametreli (`$1`, `?`) veya ORM/Supabase SDK üzerinden yazılmalıdır.",
    checklist: [
      "Kodda `SELECT ... ${...}` veya `DELETE ... ${...}` deseni varsa hemen parametreli sorguya çevir.",
      "Giriş için kendi raw SQL login'ini değil, Supabase Auth / Clerk kullan.",
    ],
    aiAuditPrompt: `Tüm backend dosyalarında template literal (\`\${...}\`) ile kurulmuş raw SQL sorgularını tara ve parametreli sorgulara ($1) veya ORM metodlarına dönüştür.`,
  },
};

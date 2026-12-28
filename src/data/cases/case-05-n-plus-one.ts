import type { CaseScenario } from "@/types/case";

export const CASE_05_N_PLUS_ONE_COLLAPSE: CaseScenario = {
  slug: "n-plus-one-collapse",
  code: "INC-05",
  number: 5,
  title: "100 Kullanıcı Geldi, Site Çöktü",
  tagline: "Döngü içindeki N+1 SQL sorguları ve eksik index yüzünden 100 eşzamanlı kullanıcıda veritabanı havuzu kilitleniyor.",
  category: "SQL & Performans",
  treeDomainId: "scale-performance",
  difficulty: "Zor",
  xpReward: 350,
  estimatedMinutes: 6,
  availability: "active",
  workbenchType: "sql-studio",
  defaultDevToolsTab: "database",
  briefing: {
    context:
      "Proje yönetim panelin 3 kişilik ekip testinde 120ms'de açılıyordu. Product Hunt lansmanı yaptın ve aynı anda 100 kullanıcı /dashboard sayfasına girdi.",
    symptom:
      "Sayfa 4 saniyede açılmaya başladı, ardından PostgreSQL 'Too many connections / Pool timeout (503)' hatasıyla tüm site çöktü.",
    mission:
      "Dashboard isteğini tetikle, F12 > DB / SQL ve Sources sekmesinde N+1 sorgu fırtınasını yakala, tek sorgu + index ile mimariyi düzelt ve AI'a doğru görevi ver.",
  },
  miniApp: {
    appName: "SprintBoard SaaS",
    urlBar: "https://sprintboard.app/dashboard",
    promptLabel: "50 projeli yönetim paneli yüklemesi (100 eşzamanlı kullanıcı simülasyonu)",
    sampleInput:
      "GET /api/dashboard → 50 proje + her projenin açık görev sayısı çekiliyor.",
    actionButtonLabel: "Dashboard'u Yükle (100x Yük)",
    brokenOutput: {
      statusBadge: "503 Pool Timeout — 51 SQL Sorgusu / İstek!",
      text: "Toplam süre: 3.840ms · 100 kullanıcı × 51 sorgu = 5.100 eşzamanlı sorgu!",
      subtext:
        "AI, 50 projenin her biri için for döngüsünde ayrı SELECT COUNT(*) çalıştırmış. tasks.project_id üzerinde index de olmayınca DB CPU %100'e vurdu.",
    },
    fixedOutput: {
      statusBadge: "200 OK — 14ms · Tek Aggregate SQL + Index",
      text: "50 proje ve görev sayıları tek JOIN/GROUP BY sorgusunda 14ms'de döndü.",
      subtext:
        "51 sorgu → 1 sorguya indi; tasks(project_id) B-Tree Index ile full-table scan ortadan kalktı.",
    },
  },
  brokenFlow: {
    nodes: [
      {
        id: "browser",
        label: "100 Eşzamanlı Kullanıcı",
        sublabel: "GET /api/dashboard",
        layer: "client",
        x: 16,
        y: 50,
        health: "warning",
        badge: "3.8s / 503 TIMEOUT",
        inspector: {
          summary:
            "100 kullanıcı aynı anda tek bir sayfa açtı ama arka planda her kullanıcı 51 ayrı veritabanı gidiş-gelişi tetikledi.",
          environment: "Client Traffic",
        },
      },
      {
        id: "api-server",
        label: "Dashboard API",
        sublabel: "for (p of projects) await db()",
        layer: "server",
        x: 50,
        y: 50,
        health: "danger",
        badge: "N+1 DÖNGÜSÜ (51x)",
        inspector: {
          summary:
            "Önce 1 sorguyla 50 proje çekildi, sonra for döngüsü içinde 50 kez daha veritabanına gidildi. Bağlantı havuzu (Connection Pool) saniyeler içinde tükendi.",
          environment: "Node.js Server",
          exposedData: ["1 + 50 = 51 SQL Queries / Request"],
        },
      },
      {
        id: "postgres",
        label: "PostgreSQL DB",
        sublabel: "Seq Scan (project_id INDEX YOK)",
        layer: "database",
        x: 84,
        y: 50,
        health: "danger",
        badge: "CPU %100 · POOL DOLU",
        inspector: {
          summary:
            "Her bir alt sorgu tasks tablosunu baştan sona (Sequential Scan) tarıyor çünkü project_id kolonunda index yok.",
          environment: "PostgreSQL 16",
          exposedData: ["5.100 concurrent queries", "Missing Index: tasks(project_id)"],
        },
      },
    ],
    edges: [
      {
        id: "e-n1-1",
        from: "browser",
        to: "api-server",
        label: "100x GET /api/dashboard",
        status: "warning",
        sequence: 1,
      },
      {
        id: "e-n1-2",
        from: "api-server",
        to: "postgres",
        label: "51x SQL Loop (Seq Scan!)",
        status: "danger",
        sequence: 2,
      },
    ],
  },
  fixedFlow: {
    nodes: [
      {
        id: "browser",
        label: "100 Eşzamanlı Kullanıcı",
        sublabel: "GET /api/dashboard",
        layer: "client",
        x: 16,
        y: 50,
        health: "secure",
        badge: "14ms · 200 OK",
        inspector: {
          summary:
            "100 eşzamanlı kullanıcı altında bile tüm dashboard 14ms yanıt süresiyle akıcı çalışıyor.",
          environment: "Client Traffic",
        },
      },
      {
        id: "api-server",
        label: "Dashboard API",
        sublabel: "Tek JOIN + GROUP BY",
        layer: "server",
        x: 50,
        y: 50,
        health: "secure",
        badge: "1 SQL SORGUSU",
        inspector: {
          summary:
            "Döngü içi sorgular kaldırıldı; projeler ve görev sayıları tek bir SQL sorgusuyla alındı.",
          environment: "Node.js Server",
        },
      },
      {
        id: "postgres",
        label: "PostgreSQL DB",
        sublabel: "Index Scan (idx_tasks_project_id)",
        layer: "database",
        x: 84,
        y: 50,
        health: "secure",
        badge: "CPU %8 · SAĞLIKLI",
        inspector: {
          summary:
            "B-Tree index sayesinde tablo taranmadan milisaniyeler içinde gruplama yapıldı.",
          environment: "PostgreSQL 16",
        },
      },
    ],
    edges: [
      {
        id: "e-n1-ok-1",
        from: "browser",
        to: "api-server",
        label: "100x GET /api/dashboard",
        status: "secure",
        sequence: 1,
      },
      {
        id: "e-n1-ok-2",
        from: "api-server",
        to: "postgres",
        label: "1x JOIN + Index Scan (14ms)",
        status: "secure",
        sequence: 2,
      },
    ],
  },
  brokenDevTools: {
    network: [
      {
        id: "n1-req-1",
        method: "GET",
        url: "https://sprintboard.app/api/dashboard",
        domain: "sprintboard.app",
        path: "/api/dashboard",
        status: 503,
        statusText: "Service Unavailable (DB Pool Exhausted)",
        durationMs: 3840,
        size: "0.3 kB",
        initiator: "DashboardPage.tsx:12",
        riskTag: "DARBOĞAZ",
        requestHeaders: [{ key: "Accept", value: "application/json" }],
        responseHeaders: [{ key: "Content-Type", value: "application/json" }],
        responseBody: JSON.stringify(
          { error: "Database connection pool timeout after 3840ms (51 queries queued)" },
          null,
          2
        ),
      },
    ],
    console: [
      {
        id: "n1-log-1",
        level: "error",
        timestamp: "19:41:02.904",
        source: "PerfAuditor",
        message:
          "N+1 Darboğazı: Tek bir /api/dashboard isteği 51 ayrı SQL sorgusu tetikledi! DB / SQL ve Sources sekmelerini incele.",
      },
    ],
    sources: [
      {
        id: "src-n1",
        path: "src/app/api/dashboard/route.ts",
        language: "ts",
        runtimeBadge: "Server Route (Gizli)",
        lines: [
          { lineNumber: 1, code: 'const projects = await db.query("SELECT id, name FROM projects LIMIT 50");', highlight: "neutral" },
          { lineNumber: 2, code: "const result = [];", highlight: "neutral" },
          {
            lineNumber: 3,
            code: "for (const p of projects) {",
            highlight: "danger",
            annotation: "50 kez dönen döngü",
          },
          {
            lineNumber: 4,
            code: '  const count = await db.query("SELECT COUNT(*) FROM tasks WHERE project_id = $1", [p.id]);',
            highlight: "danger",
            isEvidence: true,
            annotation: "N+1 DARBOĞAZI: Döngü içinde her satır için ayrı SQL sorgusu!",
          },
          { lineNumber: 5, code: "  result.push({ ...p, taskCount: count });", highlight: "neutral" },
          { lineNumber: 6, code: "}", highlight: "neutral" },
        ],
      },
    ],
    database: {
      tableName: "public.projects + public.tasks",
      rlsEnabled: true,
      activePolicy: "N+1 Query Storm: 51 queries executed (Seq Scan on tasks)",
      policyStatus: "permissive",
      executedSql:
        "SELECT * FROM projects LIMIT 50; -- ardından 50x SELECT COUNT(*) FROM tasks WHERE project_id = $1;",
      durationMs: 3840,
      rowsReturned: 51,
      actorContext: "Pool: 20/20 KİLİTLİ · Index: YOK",
      columns: ["query_step", "plan_type", "calls", "total_ms"],
      policyWarning:
        "N+1 SORGUSU & EKSİK INDEX: Döngü içinde 50 ayrı Seq Scan sorgusu veritabanı bağlantı havuzunu tüketti!",
      isPolicyEvidence: true,
      rows: [
        {
          id: "q-1",
          values: ["SELECT projects", "Index Scan", "1x", "4ms"],
          highlight: "neutral",
        },
        {
          id: "q-2",
          values: ["SELECT COUNT(*) FROM tasks", "Seq Scan (No Index)", "50x (Loop)", "3836ms"],
          highlight: "danger",
          isEvidence: true,
          evidenceLabel: "N+1 Darboğazı!",
        },
      ],
    },
  },
  fixedDevTools: {
    network: [
      {
        id: "n1-req-ok",
        method: "GET",
        url: "https://sprintboard.app/api/dashboard",
        domain: "sprintboard.app",
        path: "/api/dashboard",
        status: 200,
        statusText: "OK",
        durationMs: 14,
        size: "4.1 kB",
        initiator: "DashboardPage.tsx:12",
        riskTag: "GÜVENLİ",
        requestHeaders: [{ key: "Accept", value: "application/json" }],
        responseHeaders: [
          { key: "Content-Type", value: "application/json" },
          { key: "Cache-Control", value: "private, max-age=15" },
        ],
        responseBody: JSON.stringify(
          { projects: [{ id: 1, name: "Mobile App", taskCount: 18 }], queryCount: 1 },
          null,
          2
        ),
      },
    ],
    console: [
      {
        id: "n1-log-ok",
        level: "info",
        timestamp: "19:42:10.014",
        source: "PerfAuditor",
        message: "Doğrulandı: 51 sorgu → 1 sorguya (14ms) düştü. Connection pool sağlıklı.",
      },
    ],
    sources: [
      {
        id: "src-n1-fixed",
        path: "src/app/api/dashboard/route.ts",
        language: "sql",
        runtimeBadge: "Veritabanı (PostgreSQL)",
        lines: [
          { lineNumber: 1, code: "CREATE INDEX idx_tasks_project_id ON tasks(project_id);", highlight: "secure", annotation: "B-Tree Index" },
          { lineNumber: 2, code: "", highlight: "neutral" },
          { lineNumber: 3, code: "SELECT p.id, p.name, COUNT(t.id) AS task_count", highlight: "secure" },
          { lineNumber: 4, code: "FROM projects p", highlight: "neutral" },
          { lineNumber: 5, code: "LEFT JOIN tasks t ON t.project_id = p.id", highlight: "secure", annotation: "Tek sorguda birleştirme" },
          { lineNumber: 6, code: "GROUP BY p.id LIMIT 50;", highlight: "secure" },
        ],
      },
    ],
    database: {
      tableName: "public.projects LEFT JOIN public.tasks",
      rlsEnabled: true,
      activePolicy: "Index Scan using idx_tasks_project_id (1 query total)",
      policyStatus: "secure",
      executedSql:
        "SELECT p.id, p.name, COUNT(t.id) FROM projects p LEFT JOIN tasks t ON t.project_id = p.id GROUP BY p.id LIMIT 50;",
      durationMs: 14,
      rowsReturned: 50,
      actorContext: "Pool: 2/20 Sağlıklı · Index: AKTİF",
      columns: ["query_step", "plan_type", "calls", "total_ms"],
      rows: [
        {
          id: "q-ok-1",
          values: ["JOIN + GROUP BY", "Index Scan (idx_tasks_project_id)", "1x", "14ms"],
          highlight: "secure",
        },
      ],
    },
  },
  evidencePrompt: {
    instruction:
      "F12 DevTools'ta DB / SQL sekmesindeki 50x Seq Scan satırına veya Sources sekmesindeki for döngüsü içi SQL satırına tıkla.",
    successTitle: "Kanıt Yakalandı: N+1 Sorgu Fırtınası & Eksik Foreign Key Index",
    successDetail:
      "Tek bir sayfa yüklemesi döngü içinde 51 ayrı SQL sorgusu üretmiş ve tasks.project_id üzerinde index olmadığı için DB kilitlenmiş.",
    foundLabel: "50x Loop SQL (Seq Scan · 3.840ms)",
  },
  fixOptions: [
    {
      id: "fix-bigger-server",
      title: "Veritabanı sunucusunu 4x daha pahalı pakete yükselt",
      subtitle: "Daha fazla CPU ve RAM satın alarak sorguları hızlandır.",
      badge: "Para Yakma",
      isCorrect: false,
      codePreview: `// DB Plan: $25/mo → $400/mo\n// Ama 500 kullanıcı gelince yine çökecek!`,
      wrongFeedback:
        "Donanım büyütmek N+1 mimari hatasını çözmez, sadece faturanı 10x büyütür ve 300 kullanıcıda tekrar çökersin.",
    },
    {
      id: "fix-join-and-index",
      title: "Döngüyü tek LEFT JOIN / GROUP BY sorgusuna indir + Foreign Key Index ekle",
      subtitle:
        "51 sorguyu 1 sorguya düşür ve tasks(project_id) üzerine B-Tree index oluştur.",
      badge: "Mimari Çözüm",
      isCorrect: true,
      codePreview: `CREATE INDEX idx_tasks_project_id ON tasks(project_id);\nSELECT p.id, p.name, COUNT(t.id)\nFROM projects p LEFT JOIN tasks t ON t.project_id = p.id\nGROUP BY p.id LIMIT 50;`,
      correctFeedback:
        "Kusursuz! Sorgu sayısı 51'den 1'e, yanıt süresi 3.840ms'den 14ms'ye düştü. Şimdi güvenli akışı test et.",
    },
    {
      id: "fix-promise-all",
      title: "for döngüsünü Promise.all() ile paralel çalıştır",
      subtitle: "50 sorguyu sırayla değil aynı anda ateşle.",
      badge: "Daha Hızlı Çöküş",
      isCorrect: false,
      codePreview: `await Promise.all(projects.map(p => db.query("SELECT COUNT(*)...")));`,
      wrongFeedback:
        "Daha kötü! Promise.all() 50 sorguyu aynı milisaniyede veritabanına fırlatır ve Connection Pool'u daha da hızlı kilitler.",
    },
  ],
  directAiChallenge: {
    question: "Adım 4 — AI'a Doğru Görevi Ver",
    subtitle:
      "AI'ın performanslı SQL yazması ve N+1 tuzağına düşmemesi için hangi görevi verirsin?",
    options: [
      {
        id: "n1-ai-bad",
        label: "Promise.all Tuzağı",
        toneBadge: "Riskli",
        promptText: '"Dashboard çok yavaş, for döngüsünü Promise.all ile paralel yap ki hızlansın."',
        isCorrect: false,
        feedback:
          "Promise.all sorgu sayısını azaltmaz, aksine DB bağlantı havuzunu anında patlatır.",
      },
      {
        id: "n1-ai-spec",
        label: "SQL Performans Spesifikasyonu",
        toneBadge: "Mimar Seviyesi",
        promptText:
          '"/api/dashboard rotasında döngü içindeki tüm N+1 DB çağrılarını kaldır. Projeleri ve görev sayılarını tek bir LEFT JOIN + GROUP BY sorgusuyla çek ve tasks(project_id) kolonu için CREATE INDEX migration dosyası ekle."',
        isCorrect: true,
        feedback:
          "Süper! AI'a hem N+1'i nasıl birleştireceğini hem de eksik index migration'ını net biçimde tanımladın.",
      },
      {
        id: "n1-ai-vague",
        label: "Belirsiz Prompt",
        toneBadge: "Yetersiz",
        promptText: '"100 kullanıcı gelince site yavaşlıyor, kodu optimize et."',
        isCorrect: false,
        feedback:
          "AI neyin yavaş olduğunu bilmeden React tarafında gereksiz useMemo ekleyip asıl SQL darboğazını gözden kaçırabilir.",
      },
    ],
  },
  postMortem: {
    headline: "Mimari Kural #5: Döngü İçinde Veritabanı Sorgusu (N+1) Canlıda Saatli Bombadır",
    whatWentWrong:
      "AI okunması kolay diye for döngüsü içinde her proje için ayrı SELECT COUNT(*) yazdı. 3 test kullanıcısında fark edilmeyen bu hata, 100 eşzamanlı kullanıcıda 5.100 sorguluk fırtınaya dönüştü.",
    architecturalRule:
      "İlişkili veriler tek bir JOIN / GROUP BY / IN(...) sorgusuyla çekilmeli ve WHERE / JOIN koşulunda kullanılan tüm foreign key kolonlarında mutlaka Index bulunmalıdır.",
    checklist: [
      "Kod incelemesinde for / map / Promise.all içinde await db.query veya prisma.findMany görürsen hemen kırmızı bayrak kaldır.",
      "PostgreSQL'de foreign key kolonları otomatik indexlenmez — migration'larda CREATE INDEX eklemeyi unutma.",
      "Sadece 3 kayıtla değil, gerçekçi veri hacmiyle ve EXPLAIN ANALYZE ile sorgu planını kontrol et.",
    ],
    aiAuditPrompt: `Projendeki tüm API rotalarını ve veritabanı sorgularını N+1 ve eksik index açısından denetle:
1. for, map veya Promise.all içinde veritabanı çağrısı yapan tüm N+1 döngülerini tespit et ve tek JOIN / GROUP BY veya toplu IN(...) sorgusuna dönüştür.
2. Tüm foreign key ve sık filtrelenen WHERE kolonları için eksik PostgreSQL B-Tree index'lerini migration dosyası olarak oluştur.`,
  },
};

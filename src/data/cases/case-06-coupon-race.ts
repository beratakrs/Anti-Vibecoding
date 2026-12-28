import type { CaseScenario } from "@/types/case";

export const CASE_06_COUPON_RACE: CaseScenario = {
  slug: "coupon-race-condition",
  code: "INC-06",
  number: 6,
  title: "Aynı Kupon 5 Kez Kullanıldı",
  tagline: "Tek kullanımlık %50 indirim kuponu, aynı milisaniyede paralel istek atılarak 5 kez sömürüldü (Race Condition).",
  category: "Concurrency & Transaction",
  treeDomainId: "scale-performance",
  difficulty: "Zor",
  xpReward: 400,
  estimatedMinutes: 6,
  availability: "active",
  workbenchType: "sql-studio",
  defaultDevToolsTab: "database",
  briefing: {
    context:
      "E-ticaret sitende 1 kullanımlık 'LAUNCH50' (%50 indirim) kuponu tanımladın. AI kodu önce kuponu okuyup 'used_count < 1' kontrolü yapıyor, sonra güncelliyor.",
    symptom:
      "Bir kullanıcı aynı milisaniyede 2 paralel POST isteği gönderdi. İki istek de aynı anda 'used_count = 0' okuduğu için kupon sınırını aştı ve indirim birden fazla kez uygulandı.",
    mission:
      "Paralel isteği tetikle, F12 > DB / SQL ve Sources sekmesinde Check-Then-Act yarış durumunu (Race Condition) yakala, atomik SQL ile kilitle ve AI'a doğru görevi ver.",
  },
  miniApp: {
    appName: "ShopPulse Checkout",
    urlBar: "https://shoppulse.io/api/coupons/redeem",
    promptLabel: "Aynı milisaniyede 2 paralel kupon kullanma isteği (LAUNCH50 · Limit: 1)",
    sampleInput:
      "İstek A (t=0ms) ve İstek B (t=2ms) aynı anda POST /api/coupons/redeem gönderiyor.",
    actionButtonLabel: "2 Paralel İsteği Ateşle",
    brokenOutput: {
      statusBadge: "2x 200 OK — Kupon Limiti Aşıldı! (used_count: 2 / 1)",
      text: "İstek A: %50 İndirim Uygulandı ✓\nİstek B: %50 İndirim Uygulandı ✓ [RACE CONDITION!]",
      subtext:
        "İki istek de UPDATE çalışmadan önce SELECT ile used_count=0 okudu. JS'deki if kontrolü paralel dünyada işe yaramadı.",
    },
    fixedOutput: {
      statusBadge: "İstek A: 200 OK · İstek B: 409 Conflict (Atomik Kilit)",
      text: "İstek A: %50 İndirim Uygulandı ✓ (used_count: 1 / 1)\nİstek B: 409 Kupon limiti doldu ✗",
      subtext:
        "PostgreSQL atomik UPDATE ... WHERE used_count < max_uses satırı kilitledi; yalnızca 1 istek geçti, diğeri temizce reddedildi.",
    },
  },
  brokenFlow: {
    nodes: [
      {
        id: "browser",
        label: "Paralel 2 İstek (t=0ms, t=2ms)",
        sublabel: "POST /api/coupons/redeem",
        layer: "client",
        x: 16,
        y: 50,
        health: "warning",
        badge: "EŞZAMANLI SALDIRI",
        inspector: {
          summary:
            "Çift tıklama veya basit bir script ile aynı kupon kodu için 2 milisaniye arayla iki paralel istek gönderildi.",
          environment: "Concurrent Client",
        },
      },
      {
        id: "api-server",
        label: "Redeem API (Check-Then-Act)",
        sublabel: "SELECT → if (used < 1) → UPDATE",
        layer: "server",
        x: 50,
        y: 50,
        health: "danger",
        badge: "ATOMİK DEĞİL",
        inspector: {
          summary:
            "İki sunucu iş parçacığı (Worker A & B) birbirinden habersiz SELECT çalıştırdı, ikisi de 0 gördü ve ikisi de if kontrolünden geçti!",
          environment: "Stateless Serverless Functions",
          exposedData: ["Worker A: used_count = 0 → OK", "Worker B: used_count = 0 → OK"],
        },
      },
      {
        id: "postgres",
        label: "PostgreSQL DB",
        sublabel: "coupons (used_count: 2 / max: 1)",
        layer: "database",
        x: 84,
        y: 50,
        health: "danger",
        badge: "VERİ TUTARSIZLIĞI",
        inspector: {
          summary:
            "Satır kilidi (FOR UPDATE) veya atomik WHERE koşulu olmadığı için used_count 2'ye çıktı ve tek kullanımlık kupon iki kez harcandı.",
          environment: "PostgreSQL 16",
          exposedData: ["used_count = 2 > max_uses = 1"],
        },
      },
    ],
    edges: [
      {
        id: "e-rc-1",
        from: "browser",
        to: "api-server",
        label: "2x Paralel POST (t=0ms & t=2ms)",
        status: "warning",
        sequence: 1,
      },
      {
        id: "e-rc-2",
        from: "api-server",
        to: "postgres",
        label: "2x SELECT(0) → 2x UPDATE(+1)",
        status: "danger",
        sequence: 2,
      },
    ],
  },
  fixedFlow: {
    nodes: [
      {
        id: "browser",
        label: "Paralel 2 İstek (t=0ms, t=2ms)",
        sublabel: "A: 200 OK · B: 409 Conflict",
        layer: "client",
        x: 16,
        y: 50,
        health: "secure",
        badge: "TEK İSTEK GEÇTİ",
        inspector: {
          summary:
            "Aynı anda 100 paralel istek gelse bile sadece ilk satır kilidini alan istek 200 OK alır, kalan 99'u 409 Conflict ile reddedilir.",
          environment: "Concurrent Client",
        },
      },
      {
        id: "api-server",
        label: "Redeem API (Atomik SQL)",
        sublabel: "UPDATE ... WHERE used < max",
        layer: "server",
        x: 50,
        y: 50,
        health: "secure",
        badge: "TEKLİ ATOMİK ADIM",
        inspector: {
          summary:
            "Kontrol ve artırma işlemi JS'den çıkarılıp tek bir atomik PostgreSQL UPDATE deyimine indirildi.",
          environment: "Stateless Serverless Functions",
        },
      },
      {
        id: "postgres",
        label: "PostgreSQL DB (Row Lock)",
        sublabel: "CHECK (used_count <= max_uses)",
        layer: "database",
        x: 84,
        y: 50,
        health: "secure",
        badge: "used_count: 1 / 1",
        inspector: {
          summary:
            "PostgreSQL satır kilidi ile ikinci isteği bekletti, koşul (used_count < max_uses) bozulduğu için 0 satır güncelledi.",
          environment: "PostgreSQL 16 (Atomic + Constraint)",
        },
      },
    ],
    edges: [
      {
        id: "e-rc-ok-1",
        from: "browser",
        to: "api-server",
        label: "2x Paralel POST",
        status: "secure",
        sequence: 1,
      },
      {
        id: "e-rc-ok-2",
        from: "api-server",
        to: "postgres",
        label: "Atomic UPDATE (1 satır kilitli)",
        status: "secure",
        sequence: 2,
      },
    ],
  },
  brokenDevTools: {
    network: [
      {
        id: "rc-req-a",
        method: "POST",
        url: "https://shoppulse.io/api/coupons/redeem",
        domain: "shoppulse.io",
        path: "/api/coupons/redeem (İstek A)",
        status: 200,
        statusText: "OK",
        durationMs: 44,
        size: "0.3 kB",
        initiator: "Checkout.tsx:18",
        riskTag: "YETKİSİZ",
        requestHeaders: [{ key: "Content-Type", value: "application/json" }],
        responseHeaders: [{ key: "Content-Type", value: "application/json" }],
        requestPayload: '{ "code": "LAUNCH50" }',
        responseBody: '{ "applied": true, "discount": "50%" }',
      },
      {
        id: "rc-req-b",
        method: "POST",
        url: "https://shoppulse.io/api/coupons/redeem",
        domain: "shoppulse.io",
        path: "/api/coupons/redeem (İstek B · +2ms)",
        status: 200,
        statusText: "OK (RACE!)",
        durationMs: 47,
        size: "0.3 kB",
        initiator: "Checkout.tsx:18",
        riskTag: "YETKİSİZ",
        requestHeaders: [{ key: "Content-Type", value: "application/json" }],
        responseHeaders: [{ key: "Content-Type", value: "application/json" }],
        requestPayload: '{ "code": "LAUNCH50" }',
        responseBody: '{ "applied": true, "discount": "50%" }',
      },
    ],
    console: [
      {
        id: "rc-log-1",
        level: "error",
        timestamp: "19:44:01.049",
        source: "ConcurrencyAuditor",
        message:
          "Race Condition: LAUNCH50 kuponu (max_uses=1) paralel iki istekle 2 kez onaylandı! DB / SQL ve Sources sekmelerini incele.",
      },
    ],
    sources: [
      {
        id: "src-rc",
        path: "src/app/api/coupons/redeem/route.ts",
        language: "ts",
        runtimeBadge: "Server Route (Gizli)",
        lines: [
          {
            lineNumber: 1,
            code: 'const coupon = await db.query("SELECT * FROM coupons WHERE code = $1", [code]);',
            highlight: "danger",
            annotation: "İki istek de aynı anda used_count = 0 okur",
          },
          {
            lineNumber: 2,
            code: "if (coupon.used_count >= coupon.max_uses) return NextResponse.json({ error: 'Limit' }, { status: 409 });",
            highlight: "danger",
            isEvidence: true,
            annotation: "RACE CONDITION: Check-Then-Act JS içinde atomik değildir!",
          },
          {
            lineNumber: 3,
            code: 'await db.query("UPDATE coupons SET used_count = used_count + 1 WHERE code = $1", [code]);',
            highlight: "danger",
          },
          { lineNumber: 4, code: "return NextResponse.json({ applied: true });", highlight: "neutral" },
        ],
      },
    ],
    database: {
      tableName: "public.coupons",
      rlsEnabled: true,
      activePolicy: "Transaction / Row Lock: YOK (Check-Then-Act)",
      policyStatus: "permissive",
      executedSql:
        "SELECT used_count FROM coupons WHERE code='LAUNCH50'; -- (2x 0 döndü) → UPDATE used_count = used_count + 1;",
      durationMs: 6,
      rowsReturned: 1,
      actorContext: "Eşzamanlı 2 Worker · DB Constraint: YOK",
      columns: ["code", "used_count", "max_uses", "status"],
      policyWarning:
        "VERİ TUTARSIZLIĞI: used_count (2), max_uses (1) limitini aştı! Okuma ve yazma atomik yapılmadı.",
      isPolicyEvidence: true,
      rows: [
        {
          id: "cpn-1",
          values: ["LAUNCH50", "2", "1", "LIMIT AŞILDI!"],
          highlight: "danger",
          isEvidence: true,
          evidenceLabel: "Race Condition Anomalisi!",
        },
      ],
    },
  },
  fixedDevTools: {
    network: [
      {
        id: "rc-req-ok-a",
        method: "POST",
        url: "https://shoppulse.io/api/coupons/redeem",
        domain: "shoppulse.io",
        path: "/api/coupons/redeem (İstek A)",
        status: 200,
        statusText: "OK",
        durationMs: 32,
        size: "0.3 kB",
        initiator: "Checkout.tsx:18",
        riskTag: "GÜVENLİ",
        requestHeaders: [{ key: "Content-Type", value: "application/json" }],
        responseHeaders: [{ key: "Content-Type", value: "application/json" }],
        responseBody: '{ "applied": true, "discount": "50%" }',
      },
      {
        id: "rc-req-ok-b",
        method: "POST",
        url: "https://shoppulse.io/api/coupons/redeem",
        domain: "shoppulse.io",
        path: "/api/coupons/redeem (İstek B · +2ms)",
        status: 409,
        statusText: "Conflict",
        durationMs: 36,
        size: "0.2 kB",
        initiator: "Checkout.tsx:18",
        riskTag: "GÜVENLİ",
        requestHeaders: [{ key: "Content-Type", value: "application/json" }],
        responseHeaders: [{ key: "Content-Type", value: "application/json" }],
        responseBody: '{ "error": "Kupon limiti doldu" }',
      },
    ],
    console: [
      {
        id: "rc-log-ok",
        level: "info",
        timestamp: "19:45:10.036",
        source: "ConcurrencyAuditor",
        message: "Doğrulandı: Atomik UPDATE yalnızca 1 isteği onayladı, paralel 2. istek 409 aldı.",
      },
    ],
    sources: [
      {
        id: "src-rc-fixed",
        path: "src/app/api/coupons/redeem/route.ts",
        language: "sql",
        runtimeBadge: "Veritabanı (PostgreSQL)",
        lines: [
          { lineNumber: 1, code: "ALTER TABLE coupons ADD CONSTRAINT chk_uses CHECK (used_count <= max_uses);", highlight: "secure", annotation: "DB seviyesinde son kalkan" },
          { lineNumber: 2, code: "", highlight: "neutral" },
          { lineNumber: 3, code: "UPDATE coupons", highlight: "secure" },
          { lineNumber: 4, code: "SET used_count = used_count + 1", highlight: "secure" },
          { lineNumber: 5, code: "WHERE code = $1 AND used_count < max_uses", highlight: "secure", annotation: "Kontrol + Güncelleme tek atomik işlem" },
          { lineNumber: 6, code: "RETURNING *;", highlight: "secure" },
        ],
      },
    ],
    database: {
      tableName: "public.coupons",
      rlsEnabled: true,
      activePolicy: "Atomic Conditional UPDATE + CHECK (used_count <= max_uses)",
      policyStatus: "secure",
      executedSql:
        "UPDATE coupons SET used_count = used_count + 1 WHERE code = 'LAUNCH50' AND used_count < max_uses RETURNING *;",
      durationMs: 3,
      rowsReturned: 1,
      actorContext: "Row Lock Aktif · Constraint: AKTİF",
      columns: ["code", "used_count", "max_uses", "status"],
      rows: [
        {
          id: "cpn-ok-1",
          values: ["LAUNCH50", "1", "1", "GÜVENLİ (KİLİTLİ)"],
          highlight: "secure",
        },
      ],
    },
  },
  evidencePrompt: {
    instruction:
      "F12 DevTools'ta DB / SQL sekmesindeki 'used_count: 2 / max_uses: 1' anomali satırına veya Sources sekmesindeki atomik olmayan if kontrolüne tıkla.",
    successTitle: "Kanıt Yakalandı: Check-Then-Act Race Condition",
    successDetail:
      "Okuma (SELECT) ve yazma (UPDATE) ayrı adımlarda yapıldığı için paralel iki istek aynı anda kupon limitini deldi.",
    foundLabel: "LAUNCH50: used_count (2) > max_uses (1)",
  },
  fixOptions: [
    {
      id: "fix-disable-btn",
      title: "Frontend'de butona basılınca disabled={true} yap",
      subtitle: "Kullanıcının çift tıklamasını arayüzde engelle.",
      badge: "Sadece UI Önlemi",
      isCorrect: false,
      codePreview: `<button disabled={isSubmitting}>Kuponu Uygula</button>`,
      wrongFeedback:
        "İyi bir UX ama sıfır güvenlik! Kötü niyetli biri iki sekmeden veya cURL ile aynı anda 10 paralel istek atabilir.",
    },
    {
      id: "fix-atomic-update",
      title: "Atomik koşullu UPDATE (... WHERE used_count < max_uses) + DB CHECK constraint kullan",
      subtitle:
        "Kontrol ve artırmayı tek bir atomik PostgreSQL işlemine indir; satır dönmezse 409 dön.",
      badge: "Mimari Çözüm",
      isCorrect: true,
      codePreview: `const updated = await db.query(\n  "UPDATE coupons SET used_count = used_count + 1 WHERE code = $1 AND used_count < max_uses RETURNING *",\n  [code]\n);\nif (!updated.rowCount) return NextResponse.json({ error: "Limit" }, { status: 409 });`,
      correctFeedback:
        "Gerçek bir Sistem Mimarı hamlesi! Veritabanının atomik satır kilidi sayesinde kaç paralel istek gelirse gelsin limit asla aşılamaz.",
    },
    {
      id: "fix-js-mutex",
      title: "API dosyasında global bir Set() ile aktif kuponları bellekte tut",
      subtitle: "inProgress.add(code) ile aynı anda iki isteği engelle.",
      badge: "Serverless Tuzağı",
      isCorrect: false,
      codePreview: `const inProgress = new Set();\n// Vercel'de her istek farklı sunucu/isolate'te çalışabilir!`,
      wrongFeedback:
        "Vercel/Serverless veya çoklu sunucu ortamında her istek farklı bir RAM alanında çalışır — bellek içi Set() paylaşılmaz ve race condition devam eder.",
    },
  ],
  directAiChallenge: {
    question: "Adım 4 — AI'a Doğru Görevi Ver",
    subtitle:
      "Bakiye, stok veya kupon düşümü gibi kritik işlemleri AI'a race-condition'a dayanıklı yazdırmak için hangi görevi verirsin?",
    options: [
      {
        id: "rc-ai-weak",
        label: "Belirsiz Prompt",
        toneBadge: "Yetersiz",
        promptText: '"Kupon iki kez kullanılmasın, butonu kilitle ve backendde kontrol ekle."',
        isCorrect: false,
        feedback:
          "AI yine SELECT → if → UPDATE yazacaktır; bu desen eşzamanlı isteklerde her zaman kırılır.",
      },
      {
        id: "rc-ai-spec",
        label: "Atomik Transaction Spesifikasyonu",
        toneBadge: "Mimar Seviyesi",
        promptText:
          '"Kupon kullanımında JS-side SELECT-then-UPDATE kullanma. Tek bir atomik SQL UPDATE coupons SET used_count = used_count + 1 WHERE code = $1 AND used_count < max_uses RETURNING * sorgusu yaz; dönen satır yoksa 409 dön ve tabloya CHECK (used_count <= max_uses) constraint ekle."',
        isCorrect: true,
        feedback:
          "Principal Auditor seviyesi! Eşzamanlılık güvenliğini doğrudan veritabanı motorunun atomik garantisine bağladın.",
      },
      {
        id: "rc-ai-ram",
        label: "RAM Kilidi Prompt'u",
        toneBadge: "Serverless Hatalı",
        promptText: '"Sunucu tarafında bir in-memory Map oluşturup aynı kupona gelen istekleri sıraya koy."',
        isCorrect: false,
        feedback:
          "Serverless ve çoklu instance ortamlarda in-memory kilitler çalışmaz; kilit veritabanında veya Redis'te olmalıdır.",
      },
    ],
  },
  postMortem: {
    headline: "Mimari Kural #6: Bakiye, Stok ve Kuponda 'Önce Oku, Sonra Yaz' Asla Güvenli Değildir",
    whatWentWrong:
      "AI, SELECT ile mevcut sayıyı okuyup JS'de if ile kontrol ettikten sonra UPDATE attı. Aynı milisaniyede gelen iki paralel istek bu boşluktan (TOCTOU / Race Condition) geçip tek kullanımlık kuponu 2 kez harcadı.",
    architecturalRule:
      "Para, stok, kredi ve kupon gibi sınırlı kaynaklarda kontrol ve güncelleme tek bir atomik SQL UPDATE ... WHERE (veya SELECT ... FOR UPDATE transaction) içinde yapılmalı ve DB CHECK constraint ile desteklenmelidir.",
    checklist: [
      "Bakiye/stok/kupon azaltan her kodda SELECT → if → UPDATE kalıbı görürsen hemen atomik UPDATE veya Transaction'a çevir.",
      "Serverless ortamda (Vercel) global bellek değişkenlerine (Set/Map) güvenerek kilit kurmaya çalışma.",
      "Veritabanı şemasına CHECK (used_count <= max_uses) veya CHECK (balance >= 0) ekleyerek fiziksel sınır koy.",
    ],
    aiAuditPrompt: `Projendeki tüm kupon, stok, kredi ve bakiye güncelleme uç noktalarını Race Condition (TOCTOU) açısından denetle:
1. SELECT ile okuyup JS if bloğundan sonra UPDATE yapan tüm Check-Then-Act desenlerini bul.
2. Bunları tek bir atomik koşullu SQL UPDATE (... WHERE ... RETURNING *) veya PostgreSQL SELECT ... FOR UPDATE transaction'ına dönüştür.
3. İlgili tablolara negatif bakiye veya limit aşımını veritabanı seviyesinde engelleyen CHECK constraint migration'ları ekle.`,
  },
};

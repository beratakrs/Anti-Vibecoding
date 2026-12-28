import type { CaseScenario } from "@/types/case";

export const CASE_07_WEBHOOK_FAKE_PAYMENT: CaseScenario = {
  slug: "webhook-fake-payment",
  code: "INC-07",
  number: 7,
  title: "Ödeme Yapmadan Pro Üyelik Açıldı",
  tagline: "Webhook endpoint'inde HMAC imza doğrulaması eksik olduğu için saldırgan sahte Stripe JSON'ı atarak bedavaya Pro oldu.",
  category: "Auth & IDOR",
  treeDomainId: "auth-security",
  difficulty: "Zor",
  xpReward: 450,
  estimatedMinutes: 6,
  availability: "active",
  workbenchType: "server-logs",
  defaultDevToolsTab: "network",
  briefing: {
    context:
      "AI asistanınla SaaS uygulamana Stripe ödeme entegrasyonu ve `/api/webhooks/stripe` dinleyicisi ekledin. Ödeme başarılı olduğunda kullanıcıyı otomatik Pro plana yükseltiyor.",
    symptom:
      "Gece boyunca 140 yeni Pro hesap açıldı ama Stripe kasasına ₺0 girdi! Saldırganlar doğrudan webhook adresine sahte `checkout.session.completed` JSON'ı yolluyor.",
    mission:
      "Sahte webhook isteğinin neden kabul edildiğini Network/Sources'ta yakala, kriptografik imza doğrulamasını zorunlu kıl ve AI'a net güvenlik görevi ver.",
  },
  miniApp: {
    appName: "ProPlan SaaS Billing",
    urlBar: "https://proplan.app/api/webhooks/stripe",
    promptLabel: "Saldırganın Gönderdiği Sahte Webhook (cURL)",
    sampleInput: '{ "type": "checkout.session.completed", "userId": "attacker_99" }',
    actionButtonLabel: "Sahte Ödeme Webhook'u Gönder",
    brokenOutput: {
      statusBadge: "200 OK — BEDAVAYA PRO AÇILDI!",
      text: "Kullanıcı attacker_99 → PRO PLAN AKTİF! (Stripe kasası: $0)",
      subtext:
        "Webhook rotası `stripe-signature` HMAC imzasını doğrulamadan gelen JSON'a doğrudan inandı!",
    },
    fixedOutput: {
      statusBadge: "400 Bad Request — Sahte İmza Reddedildi",
      text: "Webhook Error: Missing or invalid stripe-signature header.",
      subtext:
        "Sunucu ham gövdeyi (raw body) `WEBHOOK_SECRET` ile HMAC doğrulamasından geçirdi ve imzasız isteği veritabanına gitmeden reddetti.",
    },
  },
  brokenFlow: {
    nodes: [
      {
        id: "browser",
        label: "Saldırgan (cURL)",
        sublabel: "İmzasız Sahte JSON",
        layer: "client",
        x: 16,
        y: 50,
        health: "danger",
        badge: "SAHTE WEBHOOK",
        inspector: {
          summary:
            "Saldırgan Stripe sunucusu gibi davranıp `/api/webhooks/stripe` adresine kendi eliyle yazdığı JSON'ı gönderiyor.",
          environment: "Harici İstemci",
          exposedData: ['type: "checkout.session.completed"', "stripe-signature: YOK"],
        },
      },
      {
        id: "webhook-server",
        label: "Webhook Route",
        sublabel: "/api/webhooks/stripe",
        layer: "server",
        x: 50,
        y: 50,
        health: "danger",
        badge: "İMZA KONTROLÜ YOK",
        inspector: {
          summary:
            "AI sadece `const event = await req.json()` yazmış! İsteğin gerçekten Stripe'tan gelip gelmediğini kriptografik olarak doğrulamıyor.",
          environment: "Next.js Server Route",
        },
      },
      {
        id: "db",
        label: "Veritabanı",
        sublabel: "subscriptions",
        layer: "database",
        x: 84,
        y: 50,
        health: "danger",
        badge: "SAHTE PRO AÇILDI",
        inspector: {
          summary: "Ödeme yapılmadığı halde kullanıcı Pro plana yükseltildi.",
          environment: "PostgreSQL",
        },
      },
    ],
    edges: [
      {
        id: "e-fake-hook",
        from: "browser",
        to: "webhook-server",
        label: "POST (İmza Yok!)",
        protocol: "HTTPS",
        status: "danger",
        sequence: 1,
      },
      {
        id: "e-hook-db",
        from: "webhook-server",
        to: "db",
        label: "UPDATE plan='PRO'",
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
        label: "Saldırgan (cURL)",
        sublabel: "Sahte JSON",
        layer: "client",
        x: 16,
        y: 50,
        health: "neutral",
        badge: "SAHTE İSTEK",
        inspector: {
          summary: "Saldırganın `STRIPE_WEBHOOK_SECRET` anahtarı olmadığı için geçerli HMAC imzası üretemez.",
          environment: "Harici İstemci",
        },
      },
      {
        id: "webhook-server",
        label: "Webhook Route",
        sublabel: "stripe.webhooks.constructEvent()",
        layer: "server",
        x: 50,
        y: 50,
        health: "secure",
        badge: "400 İMZA REDDEDİLDİ",
        inspector: {
          summary:
            "Ham gövde (`await req.text()`) ve `stripe-signature` başlığı `STRIPE_WEBHOOK_SECRET` ile doğrulandı; sahte istek anında engellendi.",
          environment: "Next.js Server Route",
        },
      },
      {
        id: "db",
        label: "Veritabanı",
        sublabel: "subscriptions",
        layer: "database",
        x: 84,
        y: 50,
        health: "secure",
        badge: "KORUNDU",
        inspector: {
          summary: "Doğrulanmamış istek veritabanına hiç ulaşamadı.",
          environment: "PostgreSQL",
        },
      },
    ],
    edges: [
      {
        id: "e-fake-blocked",
        from: "browser",
        to: "webhook-server",
        label: "POST → 400 Invalid Signature",
        protocol: "HTTPS",
        status: "secure",
        sequence: 1,
      },
    ],
  },
  brokenDevTools: {
    network: [
      {
        id: "req-fake-stripe",
        method: "POST",
        url: "https://proplan.app/api/webhooks/stripe",
        domain: "proplan.app",
        path: "/api/webhooks/stripe",
        status: 200,
        statusText: "OK (Sahte Ödeme Onaylandı!)",
        durationMs: 63,
        size: "194 B",
        initiator: "curl/8.4.0 (Harici Saldırgan)",
        riskTag: "YETKİSİZ",
        requestHeaders: [
          {
            key: "stripe-signature",
            value: "(YOK — İmza Başlığı Gönderilmedi!)",
            isEvidence: true,
            evidenceHint: "stripe-signature başlığı olmadığı halde 200 OK döndü! Bu kanıta tıkla.",
          },
          { key: "Content-Type", value: "application/json" },
        ],
        responseHeaders: [{ key: "content-type", value: "application/json" }],
        requestPayload: JSON.stringify(
          { type: "checkout.session.completed", data: { userId: "attacker_99" } },
          null,
          2
        ),
        responseBody: JSON.stringify(
          { received: true, upgradedUser: "attacker_99", plan: "PRO" },
          null,
          2
        ),
      },
    ],
    console: [
      {
        id: "log-wh-1",
        level: "warn",
        timestamp: "03:14:22.410",
        source: "BillingAudit",
        message: "KRİTİK: attacker_99 için Pro plan açıldı ama Stripe ödemesi bulunamadı!",
      },
    ],
    sources: [
      {
        id: "src-webhook-broken",
        path: "src/app/api/webhooks/stripe/route.ts",
        language: "ts",
        runtimeBadge: "Server Route (Gizli)",
        lines: [
          { lineNumber: 1, code: "export async function POST(req: Request) {", highlight: "neutral" },
          {
            lineNumber: 2,
            code: "  const event = await req.json(); // 🚨 İmza doğrulaması yok!",
            highlight: "danger",
            isEvidence: true,
            annotation: "KRİTİK: stripe-signature doğrulanmadan JSON kabul ediliyor!",
          },
          { lineNumber: 3, code: '  if (event.type === "checkout.session.completed") {', highlight: "neutral" },
          { lineNumber: 4, code: '    await db.users.upgradeToPro(event.data.userId);', highlight: "danger" },
          { lineNumber: 5, code: "  }", highlight: "neutral" },
          { lineNumber: 6, code: "  return Response.json({ received: true });", highlight: "neutral" },
          { lineNumber: 7, code: "}", highlight: "neutral" },
        ],
      },
    ],
  },
  fixedDevTools: {
    network: [
      {
        id: "req-wh-400",
        method: "POST",
        url: "https://proplan.app/api/webhooks/stripe",
        domain: "proplan.app",
        path: "/api/webhooks/stripe",
        status: 400,
        statusText: "Bad Request (Invalid Signature)",
        durationMs: 11,
        size: "96 B",
        initiator: "curl/8.4.0",
        riskTag: "GÜVENLİ",
        requestHeaders: [{ key: "stripe-signature", value: "(YOK)" }],
        responseHeaders: [{ key: "content-type", value: "application/json" }],
        responseBody: JSON.stringify({ error: "Invalid Stripe signature" }, null, 2),
      },
    ],
    console: [
      {
        id: "log-wh-fixed",
        level: "info",
        timestamp: "03:18:05.120",
        source: "StripeWebhook",
        message: "400 Bad Request: Geçersiz stripe-signature reddedildi.",
      },
    ],
    sources: [
      {
        id: "src-webhook-fixed",
        path: "src/app/api/webhooks/stripe/route.ts",
        language: "ts",
        runtimeBadge: "Server Route (Gizli)",
        lines: [
          { lineNumber: 1, code: "export async function POST(req: Request) {", highlight: "neutral" },
          { lineNumber: 2, code: "  const rawBody = await req.text();", highlight: "secure" },
          { lineNumber: 3, code: '  const sig = req.headers.get("stripe-signature");', highlight: "secure" },
          {
            lineNumber: 4,
            code: "  const event = stripe.webhooks.constructEvent(rawBody, sig!, process.env.STRIPE_WEBHOOK_SECRET!);",
            highlight: "secure",
            annotation: "GÜVENLİ: Ham gövde + HMAC imza doğrulaması",
          },
          { lineNumber: 5, code: "  // Sadece doğrulanmış Stripe olaylarını işle...", highlight: "neutral" },
          { lineNumber: 6, code: "}", highlight: "neutral" },
        ],
      },
    ],
  },
  evidencePrompt: {
    instruction:
      "F12 Network'te `stripe-signature` başlığı olmadığı halde 200 OK dönen webhook isteğine (veya Sources'taki imzasız `req.json()` satırına) tıkla.",
    successTitle: "Kanıt Yakalandı: Doğrulanmamış Ödeme Webhook'u",
    successDetail:
      "Webhook endpoint'i `stripe-signature` HMAC imzasını doğrulamadığı için internetten gelen herhangi bir sahte JSON ile Pro üyelik açılabiliyor.",
    foundLabel: "stripe-signature: YOK → 200 OK (Pro Açıldı)",
  },
  fixOptions: [
    {
      id: "fix-check-user-agent",
      title: "User-Agent başlığında 'Stripe' yazıyor mu diye kontrol et",
      subtitle: "Sadece Stripe yazan istekleri kabul et.",
      badge: "Sahte Güvenlik",
      isCorrect: false,
      codePreview: `if (!req.headers.get("user-agent")?.includes("Stripe")) return 403;`,
      wrongFeedback:
        "Saldırgan cURL komutuna `-H 'User-Agent: Stripe/1.0'` ekleyerek bu kontrolü 1 saniyede aşar!",
    },
    {
      id: "fix-hmac-verify",
      title: "Ham gövdeyi (`req.text()`) ve `stripe-signature` başlığını HMAC ile doğrula",
      subtitle:
        "`stripe.webhooks.constructEvent(rawBody, sig, STRIPE_WEBHOOK_SECRET)` kullanarak kriptografik doğrulama yap.",
      badge: "Mimari Çözüm",
      isCorrect: true,
      codePreview: `const rawBody = await req.text();\nconst sig = req.headers.get("stripe-signature");\nconst event = stripe.webhooks.constructEvent(rawBody, sig!, process.env.STRIPE_WEBHOOK_SECRET!);`,
      correctFeedback:
        "Mükemmel! Kriptografik imza doğrulaması olmadan hiçbir ödeme olayı işlenemez. Ayrıca idempotency için event.id kaydı da tutmalısın.",
    },
    {
      id: "fix-secret-url",
      title: "Webhook URL'sini `/api/webhooks/gizli-stripe-999` yap",
      subtitle: "URL'yi tahmin edilmez hale getir.",
      badge: "Zayıf Koruma",
      isCorrect: false,
      codePreview: `// URL sızdığı anda tüm koruma çöker!`,
      wrongFeedback:
        "Gizli URL loglardan veya proxy'lerden sızabilir. Ödeme sistemlerinde kriptografik HMAC imza doğrulaması zorunludur.",
    },
  ],
  directAiChallenge: {
    question: "Adım 4 — AI'a Doğru Görevi Ver",
    subtitle: "Ödeme webhook'larını kurşun geçirmez yapmak için AI'a hangi spesifikasyonu verirsin?",
    options: [
      {
        id: "ai-vague",
        label: "Belirsiz İstek",
        toneBadge: "Yetersiz",
        promptText: '"Stripe webhook güvenli olsun, sahte ödeme gelmesin."',
        isCorrect: false,
        feedback: "AI sadece basit bir if/header kontrolü ekleyip ham gövde (raw body) HMAC doğrulamasını atlayabilir.",
      },
      {
        id: "ai-hmac-spec",
        label: "Kriptografik Webhook Spesifikasyonu",
        toneBadge: "Mimar Seviyesi",
        promptText:
          '"/api/webhooks/stripe rotasında req.json() yerine req.text() ile ham gövdeyi oku. stripe-signature başlığını process.env.STRIPE_WEBHOOK_SECRET ile stripe.webhooks.constructEvent() üzerinden doğrula; imza geçersizse 400 dön ve aynı event.id\'nin iki kez işlenmesini engelle (idempotency)."',
        isCorrect: true,
        feedback:
          "Principal Architect seviyesi talimat! Hem raw body HMAC doğrulamasını hem idempotency kuralını eksiksiz tanımladın.",
      },
    ],
  },
  postMortem: {
    headline: "Ödeme Kuralı: İmzası Doğrulanmamış Webhook = Açık Kasa",
    whatWentWrong:
      "AI, Stripe webhook endpoint'inde `req.json()` ile gelen veriye doğrudan güvendi ve `stripe-signature` HMAC doğrulamasını atladı.",
    architecturalRule:
      "Stripe, LemonSqueezy, GitHub veya Iyzico gibi tüm harici webhook'larda ham gövde (`rawBody`) + gizli `WEBHOOK_SECRET` ile kriptografik imza doğrulaması ve `event.id` idempotency kontrolü zorunludur.",
    checklist: [
      "Webhook gövdesini `req.json()` ile değil `req.text()` (raw body) ile oku.",
      "Sağlayıcının resmi imza doğrulama metodunu (`constructEvent` / HMAC-SHA256) kullan.",
      "Aynı webhook 2 kez gelirse çifte işlem olmaması için `processed_events` tablosunda `event.id` sakla.",
    ],
    aiAuditPrompt: `Projendeki tüm /api/webhooks/* endpoint'lerini tara:
1. Her webhook'ta raw body üzerinden HMAC imza doğrulaması yapıldığını doğrula.
2. İmza eksik veya geçersizse 400/401 dönüldüğünden ve event.id ile idempotency sağlandığından emin ol.`,
  },
};

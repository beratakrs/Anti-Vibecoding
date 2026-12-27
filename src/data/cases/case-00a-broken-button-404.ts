import type { CaseScenario } from "@/types/case";

export const CASE_00A_BROKEN_BUTTON_404: CaseScenario = {
  slug: "broken-button-404",
  code: "INC-00A",
  number: 0,
  title: "Butona Basıyorum Hiçbir Şey Olmuyor",
  tagline: "İletişim formuna basınca ekranda hiçbir uyarı yok; ama F12 Network sekmesi kırmızı 404 bağırıyor.",
  category: "Async & HTTP/CORS",
  treeDomainId: "client-network",
  difficulty: "Başlangıç",
  xpReward: 50,
  estimatedMinutes: 2,
  availability: "active",
  defaultDevToolsTab: "network",
  briefing: {
    context:
      "AI ile kendi portföy sitene sade bir 'İletişim Formu' ekledin. Tasarım harika görünüyor ve her şey hatasız derlendi.",
    symptom:
      "Kullanıcılar 'Mesajı Gönder' butonuna bastığında ekranda hiçbir şey olmuyor — ne onay çıkıyor ne de hata mesajı!",
    mission:
      "Önce butona basıp olayı tetikle, sonra F12 Network sekmesinde kırmızı 404 isteğini yakala ve doğru adresi bağla.",
  },
  miniApp: {
    appName: "Portföy İletişim Formu",
    urlBar: "https://benimsitem.vercel.app/contact",
    promptLabel: "Ziyaretçi Mesajı",
    sampleInput: "Merhaba! Yeni web projemiz için sizinle çalışmak istiyoruz.",
    actionButtonLabel: "Mesajı Gönder",
    brokenOutput: {
      statusBadge: "Sessiz Hata — Ekranda hiçbir şey olmadı",
      text: "(Form hiçbir tepki vermedi. Mesaj gitmedi.)",
      subtext:
        "Kullanıcı ekranında hata yok ama arka planda istek 404 Not Found ile patladı. F12 > Network sekmesine bak!",
    },
    fixedOutput: {
      statusBadge: "200 OK — Mesaj iletildi",
      text: "✓ Mesajınız başarıyla kaydedildi! En kısa sürede dönüş yapacağız.",
      subtext:
        "İstek artık doğru sunucu kapısına (/api/contact) gidiyor ve hata olursa kullanıcıya temiz bir uyarı gösteriliyor.",
    },
  },
  brokenFlow: {
    nodes: [
      {
        id: "browser",
        label: "Tarayıcı (Form)",
        sublabel: "ContactForm.tsx",
        layer: "client",
        x: 20,
        y: 50,
        health: "warning",
        badge: "YANLIŞ URL",
        inspector: {
          summary:
            "Form bileşeni butona basılınca `/api/contct` (eksik 'a' harfi) adresine POST isteği atıyor.",
          environment: "Browser Runtime",
          notes: "AI bazen route adını oluştururken bir harfi eksik yazabilir.",
        },
      },
      {
        id: "nextjs-server",
        label: "Next.js Sunucu",
        sublabel: "/api/contact (Bekliyor)",
        layer: "server",
        x: 78,
        y: 50,
        health: "danger",
        badge: "404 NOT FOUND",
        inspector: {
          summary:
            "Sunucuda `/api/contact` kapısı var ama `/api/contct` diye bir kapı yok. Bu yüzden anında 404 Not Found döndü.",
          environment: "Node.js Server Route",
          notes: "404 her zaman 'Böyle bir adres/kapı bulunamadı' demektir.",
        },
      },
    ],
    edges: [
      {
        id: "e-broken-404",
        from: "browser",
        to: "nextjs-server",
        label: "POST /api/contct → 404",
        protocol: "HTTPS",
        status: "danger",
        sequence: 1,
      },
    ],
  },
  fixedFlow: {
    nodes: [
      {
        id: "browser",
        label: "Tarayıcı (Form)",
        sublabel: "ContactForm.tsx",
        layer: "client",
        x: 20,
        y: 50,
        health: "secure",
        badge: "DOĞRU ADRES",
        inspector: {
          summary:
            "Form artık `/api/contact` adresine istek atıyor ve `if (!res.ok)` kontrolüyle hataları kullanıcıya bildiriyor.",
          environment: "Browser Runtime",
        },
      },
      {
        id: "nextjs-server",
        label: "Next.js Sunucu",
        sublabel: "/api/contact",
        layer: "server",
        x: 78,
        y: 50,
        health: "secure",
        badge: "200 OK",
        inspector: {
          summary:
            "Doğru endpoint isteği karşıladı, mesajı kaydetti ve JSON onay yanıtı döndü.",
          environment: "Node.js Server Route",
        },
      },
    ],
    edges: [
      {
        id: "e-fixed-200",
        from: "browser",
        to: "nextjs-server",
        label: "POST /api/contact → 200 OK",
        protocol: "HTTPS",
        status: "secure",
        sequence: 1,
      },
    ],
  },
  brokenDevTools: {
    network: [
      {
        id: "req-404-typo",
        method: "POST",
        url: "https://benimsitem.vercel.app/api/contct",
        domain: "benimsitem.vercel.app",
        path: "/api/contct",
        status: 404,
        statusText: "Not Found",
        durationMs: 42,
        size: "1.1 KB",
        initiator: "ContactForm.tsx:3",
        riskTag: "CORS",
        requestHeaders: [
          {
            key: ":path",
            value: "/api/contct",
            isEvidence: true,
            evidenceHint: "Hatalı URL! Sunucudaki gerçek adres /api/contact — bu satıra tıkla.",
          },
          { key: "Content-Type", value: "application/json" },
        ],
        responseHeaders: [{ key: "content-type", value: "text/html" }],
        requestPayload: JSON.stringify(
          { message: "Merhaba! Yeni web projemiz için sizinle çalışmak istiyoruz." },
          null,
          2
        ),
        responseBody: JSON.stringify(
          { error: "404 — /api/contct bulunamadı. Gerçek dosya: /api/contact" },
          null,
          2
        ),
      },
    ],
    console: [
      {
        id: "log-404-1",
        level: "error",
        timestamp: "14:10:02.104",
        source: "ContactForm.tsx:6",
        message: "POST https://benimsitem.vercel.app/api/contct 404 (Not Found)",
      },
    ],
    sources: [
      {
        id: "src-contact-broken",
        path: "src/components/ContactForm.tsx",
        language: "tsx",
        runtimeBadge: "Client Bundle (Tarayıcıya İner)",
        lines: [
          { lineNumber: 1, code: '"use client";', highlight: "neutral" },
          { lineNumber: 2, code: "async function handleSend(message: string) {", highlight: "neutral" },
          {
            lineNumber: 3,
            code: '  await fetch("/api/contct", {',
            highlight: "danger",
            isEvidence: true,
            annotation: "HATA: /api/contact yerine /api/contct yazılmış!",
          },
          { lineNumber: 4, code: '    method: "POST",', highlight: "neutral" },
          { lineNumber: 5, code: "    body: JSON.stringify({ message }),", highlight: "neutral" },
          { lineNumber: 6, code: "  });", highlight: "neutral" },
          { lineNumber: 7, code: "}", highlight: "neutral" },
        ],
      },
    ],
  },
  fixedDevTools: {
    network: [
      {
        id: "req-200-fixed",
        method: "POST",
        url: "https://benimsitem.vercel.app/api/contact",
        domain: "benimsitem.vercel.app",
        path: "/api/contact",
        status: 200,
        statusText: "OK",
        durationMs: 68,
        size: "248 B",
        initiator: "ContactForm.tsx:3",
        riskTag: "GÜVENLİ",
        requestHeaders: [
          { key: ":path", value: "/api/contact" },
          { key: "Content-Type", value: "application/json" },
        ],
        responseHeaders: [{ key: "content-type", value: "application/json" }],
        requestPayload: JSON.stringify(
          { message: "Merhaba! Yeni web projemiz için sizinle çalışmak istiyoruz." },
          null,
          2
        ),
        responseBody: JSON.stringify({ ok: true, message: "Mesaj kaydedildi" }, null, 2),
      },
    ],
    console: [
      {
        id: "log-200-fixed",
        level: "info",
        timestamp: "14:12:15.320",
        source: "ContactForm.tsx:9",
        message: "POST /api/contact → 200 OK. Kullanıcıya başarı bildirimi gösterildi.",
      },
    ],
    sources: [
      {
        id: "src-contact-fixed",
        path: "src/components/ContactForm.tsx",
        language: "tsx",
        runtimeBadge: "Client Bundle (Tarayıcıya İner)",
        lines: [
          { lineNumber: 1, code: '"use client";', highlight: "neutral" },
          { lineNumber: 2, code: "async function handleSend(message: string) {", highlight: "neutral" },
          {
            lineNumber: 3,
            code: '  const res = await fetch("/api/contact", {',
            highlight: "secure",
            annotation: "DOĞRU ADRES: /api/contact",
          },
          { lineNumber: 4, code: '    method: "POST",', highlight: "neutral" },
          { lineNumber: 5, code: "    body: JSON.stringify({ message }),", highlight: "neutral" },
          { lineNumber: 6, code: "  });", highlight: "neutral" },
          {
            lineNumber: 7,
            code: '  if (!res.ok) throw new Error("Mesaj gönderilemedi");',
            highlight: "secure",
          },
          { lineNumber: 8, code: "}", highlight: "neutral" },
        ],
      },
    ],
  },
  evidencePrompt: {
    instruction:
      "F12 DevTools → Network sekmesindeki kırmızı `POST /api/contct (404)` satırına (veya Sources sekmesindeki hatalı satıra) tıkla.",
    successTitle: "Kanıt Yakalandı: 404 Not Found (Yanlış Endpoint)",
    successDetail:
      "Buton aslında çalışıyordu ama sunucuda olmayan `/api/contct` adresine istek attığı için 404 hatası alıp sessizce durdu.",
    foundLabel: "POST /api/contct → 404 Not Found",
  },
  fixOptions: [
    {
      id: "fix-button-color",
      title: "Butonu yeniden tasarla ve onClick yerine onSubmit yap",
      subtitle: "Form bileşeninin görsel yapısını değiştir.",
      badge: "İlgisiz",
      isCorrect: false,
      codePreview: `<button type="submit" className="btn-primary">Gönder</button>`,
      wrongFeedback:
        "Sorun butona tıklanmaması değil! İstek sunucuya gidiyor ama yanlış URL (/api/contct) yüzünden 404 dönüyor.",
    },
    {
      id: "fix-route-url",
      title: "Endpoint yolunu /api/contact olarak düzelt ve res.ok kontrolü ekle",
      subtitle:
        "Sunucudaki gerçek route adıyla eşleştir ve hata olursa ekranda uyarı göster.",
      badge: "Doğru Çözüm",
      isCorrect: true,
      codePreview: `const res = await fetch("/api/contact", { method: "POST", body });\nif (!res.ok) setError("Gönderim başarısız (" + res.status + ")");`,
      correctFeedback:
        "Harika! Artık istek doğru sunucu kapısına ulaşıyor ve sessiz hatalar engellendi. Şimdi testi çalıştır.",
    },
    {
      id: "fix-ignore-error",
      title: "Hata çıkmasın diye fetch satırını tamamen sil",
      subtitle: "Sadece ekranda 'Gönderildi' yazısı göster.",
      badge: "Sahte Çözüm",
      isCorrect: false,
      codePreview: `setSent(true); // Sunucuya hiç göndermeden onay göster`,
      wrongFeedback:
        "Ekranda 'Gönderildi' yazar ama hiçbir ziyaretçi mesajı sana ulaşmaz!",
    },
  ],
  directAiChallenge: {
    question: "Adım 4 — AI'a Doğru Görevi Ver",
    subtitle:
      "Gerçek projende bu hatayı F12'de yakaladığında AI'a en hızlı ve net nasıl söylersin?",
    options: [
      {
        id: "ai-vague",
        label: "Belirsiz Şikayet",
        toneBadge: "Yavaş",
        promptText: '"İletişim butonuna basıyorum çalışmıyor, bozulmuş düzelt."',
        isCorrect: false,
        feedback:
          "AI nerede hata olduğunu bilmediği için tüm formu sıfırdan yeniden yazmaya kalkabilir.",
      },
      {
        id: "ai-exact",
        label: "F12 Kanıtlı Net Talimat",
        toneBadge: "Mimar Seviyesi",
        promptText:
          '"ContactForm.tsx içindeki fetch isteği F12 Network\'te POST /api/contct → 404 Not Found dönüyor. URL\'yi /api/contact olarak düzelt ve !res.ok durumunda ekranda hata mesajı göster."',
        isCorrect: true,
        feedback:
          "Süper! AI'a tam dosya, tam HTTP kodu (404) ve tam çözümü verdin — tek seferde kusursuz düzeltecektir.",
      },
      {
        id: "ai-db",
        label: "Yanlış Katman",
        toneBadge: "İlgisiz",
        promptText: '"Veritabanını silip sıfırdan kur, form çalışmıyor."',
        isCorrect: false,
        feedback:
          "404 hatası istek veritabanına ulaşmadan önce yanlış URL yüzünden oluştu; veritabanında sorun yok.",
      },
    ],
  },
  postMortem: {
    headline: "İlk Altın Refleks: Bir Şey Çalışmıyorsa Önce F12 > Network'e Bak",
    whatWentWrong:
      "AI, istemci kodunda `/api/contact` yerine `/api/contct` yazdı ve hata kontrolü (`res.ok`) eklemediği için 404 hatası ekranda hiç görünmedi.",
    architecturalRule:
      "Her HTTP durum kodu bir ipucudur: 404 = Yanlış kapı/adres. Tüm `fetch()` çağrılarında `res.ok` kontrolü olmalı ve hata kullanıcıya bildirilmelidir.",
    checklist: [
      "Butona basınca tepki yoksa ilk iş F12 > Network sekmesini aç.",
      "Kırmızı satırın yanındaki URL'yi ve 3 haneli kodu (404, 401, 500) oku.",
      "AI'a 'çalışmıyor' değil, F12'deki kırmızı satırı kopyalayıp ver.",
    ],
    aiAuditPrompt: `Projendeki tüm fetch('/api/...') çağrılarını tara:
1. Çağrılan her URL'nin src/app/api/ altında karşılık gelen bir route.ts dosyası olduğunu doğrula.
2. Her fetch sonrasında if (!res.ok) kontrolü ve kullanıcıya görünen bir hata durumu ekle.`,
  },
};

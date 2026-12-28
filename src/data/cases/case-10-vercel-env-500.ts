import type { CaseScenario } from "@/types/case";

export const CASE_10_VERCEL_ENV_500: CaseScenario = {
  slug: "vercel-missing-env-500",
  code: "INC-10",
  number: 10,
  title: "Lokalimde Çalışıyor, Vercel'de 500 Veriyor",
  tagline: "Bilgisayarında kusursuz çalışan uygulama Vercel'e yüklenince tüm veritabanı rotaları 500 hatasıyla çöktü.",
  category: "Async & HTTP/CORS",
  treeDomainId: "server-api",
  difficulty: "Kolay",
  xpReward: 130,
  estimatedMinutes: 3,
  availability: "active",
  workbenchType: "terminal-shell",
  briefing: {
    context:
      "Uygulamanı bilgisayarında (`npm run dev`) saatlerce test ettin, tek bir hata bile yoktu. GitHub'a pushlayıp Vercel'e bağladın.",
    symptom:
      "Canlı URL açılıyor ama giriş yapmaya veya veri listelemeye çalışan herkes `500 Internal Server Error` alıyor!",
    mission:
      "Olayı tetikle, Terminal'de `vercel logs` ve `vercel env ls` komutlarını inceleyerek eksik ortam değişkeni kanıtını yakala.",
  },
  miniApp: {
    appName: "TaskBoard SaaS",
    urlBar: "https://taskboard.vercel.app/api/tasks",
    promptLabel: "Canlı API Çağrısı",
    sampleInput: "GET /api/tasks (Production)",
    actionButtonLabel: "Canlı API'yi Test Et",
    brokenOutput: {
      statusBadge: "500 — Internal Server Error",
      text: '{"error": "Sunucu hatası oluştu"}',
      subtext:
        "Tarayıcıda sadece '500' görünüyor; gerçek sebep sunucu terminal loglarında! Alttaki Terminal paneline bak.",
    },
    fixedOutput: {
      statusBadge: "200 OK — Canlı Veritabanı Bağlandı!",
      text: '{"tasks": [{"id": 1, "title": "Vercel Env eklendi ✓"}]}',
      subtext:
        "Vercel Environment Variables paneline `DATABASE_URL` eklendi ve redeploy sonrası sistem kusursuz çalışıyor.",
    },
  },
  brokenFlow: {
    nodes: [
      {
        id: "browser",
        label: "Canlı Kullanıcı",
        sublabel: "taskboard.vercel.app",
        layer: "client",
        x: 18,
        y: 50,
        health: "warning",
        badge: "500 HATASI",
        inspector: {
          summary: "Kullanıcıya sadece genel bir 500 hatası döndü.",
          environment: "Browser",
        },
      },
      {
        id: "vercel-fn",
        label: "Vercel Serverless",
        sublabel: "/api/tasks",
        layer: "server",
        x: 52,
        y: 50,
        health: "danger",
        badge: "ENV EKSİK!",
        inspector: {
          summary:
            "`.env.local` dosyası `.gitignore` içinde olduğu için GitHub'a gitmedi; Vercel panelinde de `DATABASE_URL` tanımlanmamış!",
          environment: "Vercel Production Runtime",
        },
      },
      {
        id: "db",
        label: "PostgreSQL DB",
        sublabel: "Bağlantı Kurulamadı",
        layer: "database",
        x: 84,
        y: 50,
        health: "neutral",
        badge: "ULAŞILAMADI",
        inspector: {
          summary: "Sunucu bağlantı adresini bulamadığı için veritabanına hiç erişemedi.",
          environment: "Supabase PostgreSQL",
        },
      },
    ],
    edges: [
      {
        id: "e-u-v",
        from: "browser",
        to: "vercel-fn",
        label: "GET /api/tasks",
        protocol: "HTTPS",
        status: "warning",
        sequence: 1,
      },
      {
        id: "e-v-db",
        from: "vercel-fn",
        to: "db",
        label: "DATABASE_URL is undefined!",
        protocol: "CRASH",
        status: "danger",
        sequence: 2,
        dashed: true,
      },
    ],
  },
  fixedFlow: {
    nodes: [
      {
        id: "browser",
        label: "Canlı Kullanıcı",
        sublabel: "taskboard.vercel.app",
        layer: "client",
        x: 18,
        y: 50,
        health: "secure",
        badge: "200 OK",
        inspector: { summary: "Görevler listelendi.", environment: "Browser" },
      },
      {
        id: "vercel-fn",
        label: "Vercel Serverless",
        sublabel: "DATABASE_URL ✓",
        layer: "server",
        x: 52,
        y: 50,
        health: "secure",
        badge: "ENV TANIMLI",
        inspector: { summary: "Ortam değişkeni Vercel kasasından güvenle okundu.", environment: "Vercel Production" },
      },
      {
        id: "db",
        label: "PostgreSQL DB",
        sublabel: "Bağlı",
        layer: "database",
        x: 84,
        y: 50,
        health: "secure",
        badge: "200 OK",
        inspector: { summary: "Sorgu 24ms'de yanıt verdi.", environment: "Supabase PostgreSQL" },
      },
    ],
    edges: [
      {
        id: "e-ok-1",
        from: "browser",
        to: "vercel-fn",
        label: "GET /api/tasks → 200",
        protocol: "HTTPS",
        status: "secure",
        sequence: 1,
      },
      {
        id: "e-ok-2",
        from: "vercel-fn",
        to: "db",
        label: "TLS Connection OK",
        protocol: "PostgreSQL",
        status: "secure",
        sequence: 2,
      },
    ],
  },
  brokenDevTools: {
    network: [],
    console: [],
    sources: [],
    terminal: [
      {
        id: "cmd-vercel-logs",
        command: "vercel logs taskboard.vercel.app --since 5m",
        label: "Vercel Canlı Loglar",
        lines: [
          { text: "14:22:01 GET /api/tasks → 500 Internal Server Error", tone: "warn" },
          {
            text: "Error: Missing environment variable DATABASE_URL (process.env.DATABASE_URL is undefined)",
            tone: "danger",
            isEvidence: true,
            evidenceHint: "Canlı sunucuda DATABASE_URL eksik! Kanıt olarak bu satıra tıkla.",
          },
          { text: "    at getDbClient (src/lib/db.ts:4:11)", tone: "neutral" },
        ],
      },
      {
        id: "cmd-vercel-env",
        command: "vercel env ls",
        label: "Vercel Env Listesi",
        lines: [
          { text: "name                      environments", tone: "info" },
          { text: "NEXT_PUBLIC_SITE_URL      Production, Preview", tone: "neutral" },
          { text: "(DATABASE_URL bulunamadı!)", tone: "danger" },
        ],
      },
    ],
  },
  fixedDevTools: {
    network: [],
    console: [],
    sources: [],
    terminal: [
      {
        id: "cmd-vercel-env-ok",
        command: "vercel env ls",
        label: "Vercel Env (Düzeltildi)",
        lines: [
          { text: "DATABASE_URL              Production, Preview (Encrypted ✓)", tone: "secure" },
          { text: "NEXT_PUBLIC_SITE_URL      Production, Preview", tone: "secure" },
        ],
      },
    ],
  },
  evidencePrompt: {
    instruction:
      "Alttaki Terminal panelinde `vercel logs` çıktısındaki kırmızı `Missing environment variable DATABASE_URL` satırına tıkla.",
    successTitle: "Kanıt Yakalandı: Canlı Ortamda Eksik DATABASE_URL",
    successDetail:
      "`.env.local` güvenlik gereği GitHub'a gitmediği için Vercel sunucusunda `DATABASE_URL` boş kaldı.",
    foundLabel: "process.env.DATABASE_URL is undefined",
  },
  fixOptions: [
    {
      id: "fix-push-env",
      title: "`.env.local` dosyasını `.gitignore`'dan çıkarıp GitHub'a pushla",
      subtitle: "Vercel de GitHub'dan otomatik okusun.",
      badge: "KRİTİK FELAKET",
      isCorrect: false,
      codePreview: `git add -f .env.local && git push # 🚨 TÜM ŞİFRELERİN SIZAR!`,
      wrongFeedback:
        "ASLA! `.env.local` GitHub'a atılırsa veritabanı şifren saniyeler içinde botlar tarafından çalınır.",
    },
    {
      id: "fix-vercel-dashboard",
      title: "`DATABASE_URL`'i Vercel Dashboard (veya `vercel env add`) üzerinden ekleyip redeploy et",
      subtitle:
        "Şifreleri GitHub'a değil, Vercel'in şifreli Environment Variables kasasına kaydet.",
      badge: "Mimari Çözüm",
      isCorrect: true,
      codePreview: `vercel env add DATABASE_URL production\nvercel --prod`,
      correctFeedback:
        "Doğru karar! Şifrelerin GitHub'a hiç girmeden sadece canlı sunucunun şifreli kasasında saklandı.",
    },
    {
      id: "fix-hardcode-db",
      title: "Veritabanı şifresini direkt `src/lib/db.ts` içine yapıştır",
      subtitle: "Env değişkeni kullanmaktan vazgeç.",
      badge: "Tehlikeli",
      isCorrect: false,
      codePreview: `const url = "postgres://admin:Sifre123@..."`,
      wrongFeedback: "Kaynak koda gömülen şifreler Git geçmişinde sonsuza kadar kalır ve sızar.",
    },
  ],
  directAiChallenge: {
    question: "Adım 4 — AI'a Doğru Görevi Ver",
    subtitle: "Gelecekte eksik env değişkenlerini canlıya çıkmadan yakalamak için AI'a ne yaptırırsın?",
    options: [
      {
        id: "ai-fallback-fake",
        label: "Sahte Varsayılan Değer",
        toneBadge: "Yanıltıcı",
        promptText: '"DATABASE_URL yoksa localhost yazsın, hata fırlatmasın."',
        isCorrect: false,
        feedback: "Canlı sunucuda localhost çalışmaz ve sorunu gizleyerek hata ayıklamayı zorlaştırır.",
      },
      {
        id: "ai-env-example",
        label: "Fail-Fast Env Doğrulama + .env.example",
        toneBadge: "Mimar Seviyesi",
        promptText:
          '"Projede kullanılan tüm ortam değişkenlerini `.env.example` dosyasında (değerleri boş olarak) belgele ve uygulama başlarken eksik env varsa net isimle hata veren bir env doğrulama şeması ekle."',
        isCorrect: true,
        feedback: "Harika! Deploy checklist'in artık otomatik ve şeffaf olacak.",
      },
    ],
  },
  postMortem: {
    headline: "Deploy Kuralı: .env.local GitHub'a Gitmez, Canlı Panele Girilir",
    whatWentWrong:
      "Lokal geliştirme sırasında `.env.local` vardı ama Vercel paneline `DATABASE_URL` eklenmediği için canlı sunucu 500 verdi.",
    architecturalRule:
      "Gizli anahtarlar asla Git'e atılmaz. Her zaman `.env.example` ile gerekli anahtarları listele ve canlı yayın platformunun (Vercel) şifreli Environment Variables kasasına ekle.",
    checklist: [
      "`.gitignore` içinde `.env*.local` olduğundan emin ol.",
      "Her yeni gizli anahtarı hem `.env.example`'a (boş) hem Vercel Env paneline ekle.",
      "Canlıda 500 alırsan tarayıcıya değil `vercel logs` sunucu terminaline bak.",
    ],
    aiAuditPrompt: `Projede process.env ile okunan tüm değişkenleri tara:
1. Eksik olanları .env.example dosyasına ekle (gerçek değer yazmadan).
2. .gitignore dosyasının .env*.local dosyalarını koruduğunu doğrula.`,
  },
};

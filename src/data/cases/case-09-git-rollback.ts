import type { CaseScenario } from "@/types/case";

export const CASE_09_GIT_ROLLBACK: CaseScenario = {
  slug: "git-broken-deploy-rollback",
  code: "INC-09",
  number: 9,
  title: "AI 14 Dosyayı Bozdu, Site Beyaz Ekran!",
  tagline: "AI'a 'tasarımı yenile' dedin, 14 dosyayı değiştirip pushladın; canlı site tamamen çöktü.",
  category: "Async & HTTP/CORS",
  treeDomainId: "client-network",
  difficulty: "Başlangıç",
  xpReward: 80,
  estimatedMinutes: 3,
  availability: "active",
  workbenchType: "terminal-shell",
  briefing: {
    context:
      "Çalışan SaaS uygulamanı büyütmek için AI'a 'ana sayfayı ve navbar'ı komple yenile' dedin. AI 14 dosyayı değiştirdi ve sen kontrol etmeden `main` dalına pushladın.",
    symptom:
      "Canlı site 30 saniye içinde beyaz ekrana (Application Error 500) düştü! Müşteriler giriş yapamıyor.",
    mission:
      "Önce canlı durumu tetikle, sonra Ubuntu/Git Terminal'de `git log --oneline` çıktısından siteyi bozan son commit'i yakala ve güvenli `git revert` kararını ver.",
  },
  miniApp: {
    appName: "SaaS Canlı Yayın",
    urlBar: "https://my-saas.vercel.app",
    promptLabel: "Canlı Dağıtım (Production Deploy)",
    sampleInput: "Branch: main | Son Commit: 9f8e7d (AI refactor)",
    actionButtonLabel: "Canlı Siteyi Kontrol Et",
    brokenOutput: {
      statusBadge: "500 — Application Error (Beyaz Ekran)",
      text: "TypeError: Cannot read properties of undefined (reading 'layout')",
      subtext:
        "Son AI commit'i 14 dosyayı kırdı! Müşteriler şu an siteye giremiyor — Terminal'den son commit geçmişine bak.",
    },
    fixedOutput: {
      statusBadge: "200 OK — Canlı Site 5 Saniyede Kurtarıldı!",
      text: "✓ `git revert 9f8e7d` ile bozuk değişiklikler geri alındı, çalışan v2 sürümü tekrar yayında.",
      subtext:
        "Git geçmişi bozulmadan güvenli geri dönüş yapıldı; artık yeni tasarım ayrı bir branch'te test edilecek.",
    },
  },
  brokenFlow: {
    nodes: [
      {
        id: "browser",
        label: "Ziyaretçiler",
        sublabel: "my-saas.vercel.app",
        layer: "client",
        x: 18,
        y: 50,
        health: "danger",
        badge: "BEYAZ EKRAN",
        inspector: {
          summary: "Canlı kullanıcılar şu an 500 Application Error görüyor.",
          environment: "Production Browser",
        },
      },
      {
        id: "git-main",
        label: "Git main Dalı",
        sublabel: "Commit 9f8e7d (Bozuk)",
        layer: "server",
        x: 52,
        y: 50,
        health: "danger",
        badge: "14 DOSYA KIRIK",
        inspector: {
          summary: "AI'ın test edilmemiş büyük refactor'u doğrudan `main` dalına atıldı.",
          environment: "Git Repository",
        },
      },
      {
        id: "vercel",
        label: "Vercel Production",
        sublabel: "Otomatik Deploy",
        layer: "edge",
        x: 84,
        y: 50,
        health: "danger",
        badge: "500 CRASH",
        inspector: {
          summary: "main dalına her push otomatik canlıya çıktığı için hata anında tüm kullanıcılara ulaştı.",
          environment: "Vercel Edge",
        },
      },
    ],
    edges: [
      {
        id: "e-main-vercel",
        from: "git-main",
        to: "vercel",
        label: "Bozuk Commit 9f8e7d",
        protocol: "Git Push",
        status: "danger",
        sequence: 1,
      },
      {
        id: "e-vercel-user",
        from: "vercel",
        to: "browser",
        label: "500 Application Error",
        protocol: "HTTPS",
        status: "danger",
        sequence: 2,
      },
    ],
  },
  fixedFlow: {
    nodes: [
      {
        id: "browser",
        label: "Ziyaretçiler",
        sublabel: "my-saas.vercel.app",
        layer: "client",
        x: 18,
        y: 50,
        health: "secure",
        badge: "200 OK",
        inspector: {
          summary: "Canlı site kesintisiz tekrar çalışıyor.",
          environment: "Production Browser",
        },
      },
      {
        id: "git-main",
        label: "Git main Dalı",
        sublabel: "git revert 9f8e7d",
        layer: "server",
        x: 52,
        y: 50,
        health: "secure",
        badge: "GÜVENLİ GERİ DÖNÜŞ",
        inspector: {
          summary: "`git revert` geçmişi silmeden bozuk commit'i tersine çevirdi.",
          environment: "Git Repository",
        },
      },
      {
        id: "vercel",
        label: "Vercel Production",
        sublabel: "Stabil Sürüm Yayında",
        layer: "edge",
        x: 84,
        y: 50,
        health: "secure",
        badge: "AYAKTA",
        inspector: {
          summary: "Çalışan sürüm 5 saniyede tekrar yayına alındı.",
          environment: "Vercel Edge",
        },
      },
    ],
    edges: [
      {
        id: "e-revert-ok",
        from: "git-main",
        to: "vercel",
        label: "Revert Commit → Stabil",
        protocol: "Git Push",
        status: "secure",
        sequence: 1,
      },
      {
        id: "e-ok-user",
        from: "vercel",
        to: "browser",
        label: "200 OK",
        protocol: "HTTPS",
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
        id: "cmd-git-log",
        command: "git log --oneline -n 4",
        label: "Son Commit Geçmişi",
        lines: [
          {
            text: "9f8e7d1 (HEAD -> main, origin/main) AI: redesign everything (14 files changed)",
            tone: "danger",
            isEvidence: true,
            evidenceHint: "Canlı siteyi kıran son AI commit'i bu! Kanıt olarak tıkla.",
          },
          { text: "d4e5f62 feat: working checkout & dashboard (STABİL)", tone: "secure" },
          { text: "a1b2c30 feat: add user profile page", tone: "neutral" },
          { text: "7c8d9e1 chore: initial Next.js setup", tone: "neutral" },
        ],
      },
      {
        id: "cmd-git-stat",
        command: "git show --stat 9f8e7d1",
        label: "Bozulan Dosyalar",
        lines: [
          { text: "src/app/layout.tsx          | 94 +++++----- (CRASH!)", tone: "danger" },
          { text: "src/components/Navbar.tsx   | 62 ++++---", tone: "warn" },
          { text: "14 files changed, 612 insertions(+), 480 deletions(-)", tone: "warn" },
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
        id: "cmd-git-log-fixed",
        command: "git log --oneline -n 3",
        label: "Geri Dönüş Sonrası",
        lines: [
          { text: '3a9c1f0 (HEAD -> main) Revert "AI: redesign everything"', tone: "secure" },
          { text: "9f8e7d1 AI: redesign everything (reverted)", tone: "neutral" },
          { text: "d4e5f62 feat: working checkout & dashboard", tone: "secure" },
        ],
      },
    ],
  },
  evidencePrompt: {
    instruction:
      "Alttaki Terminal panelinde `git log --oneline -n 4` çıktısındaki siteyi kıran kırmızı `9f8e7d1` commit satırına tıkla.",
    successTitle: "Kanıt Yakalandı: Test Edilmeden main'e Atılan Kırık Commit",
    successDetail:
      "`9f8e7d1` commit'i 14 dosyayı tek seferde değiştirip `layout.tsx`'i kırdı. Şimdi 5 saniyede güvenli geri dönüş yap!",
    foundLabel: "commit 9f8e7d1 (14 files broken on main)",
  },
  fixOptions: [
    {
      id: "fix-ask-ai-again",
      title: "Canlı site çökmüşken AI'a 10 tur daha 'düzelt' diye yazdırmaya devam et",
      subtitle: "Müşteriler beklerken main dalında deneme-yanılma yap.",
      badge: "Zaman Kaybı",
      isCorrect: false,
      codePreview: `// Site 45 dakika daha kapalı kalır ve daha fazla dosya kırılabilir!`,
      wrongFeedback:
        "Canlı sistem çöktüğünde ilk kural: Önce 5 saniyede çalışan sürüme geri dön (rollback), sonra ayrı branch'te hata ayıkla!",
    },
    {
      id: "fix-git-revert",
      title: "`git revert 9f8e7d1` ile güvenli geri dön, yeni tasarımı ayrı branch'te dene",
      subtitle:
        "Commit geçmişini bozmadan canlıyı 5 saniyede ayağa kaldır ve `feat/redesign` dalında test et.",
      badge: "Mimari Çözüm",
      isCorrect: true,
      codePreview: `git revert 9f8e7d1 --no-edit\ngit push origin main\n# Yeni deneme için: git checkout -b feat/redesign`,
      correctFeedback:
        "Mükemmel mühendislik refleksi! Önce yangını 5 saniyede söndürdün, sonra güvenli bir dalda çalışmaya geçtin.",
    },
    {
      id: "fix-delete-repo",
      title: "GitHub reposunu silip sıfırdan proje başlat",
      subtitle: "Tüm geçmişi tamamen yok et.",
      badge: "Felaket",
      isCorrect: false,
      codePreview: `rm -rf .git`,
      wrongFeedback: "Git geçmişin senin sigortandır — onu silmek yerine `git revert` kullanmalısın!",
    },
  ],
  directAiChallenge: {
    question: "Adım 4 — AI'a Doğru Görevi Ver",
    subtitle: "Bir daha aynı felaketi yaşamamak için AI ile çalışma kuralını nasıl koyarsın?",
    options: [
      {
        id: "ai-bigbang",
        label: "Tek Seferde Her Şeyi Değiştir",
        toneBadge: "Riskli",
        promptText: '"Tüm uygulamayı tek seferde yeniden yaz ve direkt main\'e pushla."',
        isCorrect: false,
        feedback: "Büyük tek seferlik değişiklikler test edilmeden main'e atıldığında canlıyı kırar.",
      },
      {
        id: "ai-safe-branch",
        label: "Branch + Küçük Adım + Build Kuralı",
        toneBadge: "Mimar Seviyesi",
        promptText:
          '"Büyük UI/mimari değişiklikleri asla doğrudan main dalında yapma. Yeni bir feature branch aç, küçük adımlarla ilerle ve her adımda `npm run build` sıfır hata vermeden merge etme."',
        isCorrect: true,
        feedback: "Kusursuz! Profesyonel ekiplerin sıfır kesintiyle çalışma standardı tam budur.",
      },
    ],
  },
  postMortem: {
    headline: "Git Altın Kuralı: Yangında Önce Revert, Sonra Debug",
    whatWentWrong:
      "AI 14 dosyayı tek seferde değiştirdi ve `npm run build` veya önizleme branch'i kullanılmadan doğrudan `main` dalına pushlandı.",
    architecturalRule:
      "Her büyük AI değişikliğinden önce `git commit` al veya ayrı bir `feature` branch aç. Canlı kırılırsa tamir etmeye çalışmadan önce `git revert` / Vercel Rollback ile saniyeler içinde stabil sürüme dön.",
    checklist: [
      "AI'a büyük görev vermeden önce mevcut çalışan halini commit et.",
      "Pushlamadan önce yerelde `npm run build` ile sıfır hata olduğunu doğrula.",
      "Canlı kırılırsa ilk refleks: `git revert <commit>` veya Vercel Instant Rollback.",
    ],
    aiAuditPrompt: `Büyük değişiklikler yaparken şu kurallara uy:
1. Tek seferde 3-4 dosyadan fazlasını değiştirmeden önce planı özetle.
2. Her aşamanın sonunda \`npx tsc --noEmit\` ve \`npm run build\` ile derleme doğrulaması yap.`,
  },
};

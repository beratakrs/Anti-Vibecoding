import type { LessonModule } from "@/types/lesson";

export const EXTENDED_LESSONS: LessonModule[] = [
  // =========================================================================
  // AI MÜHENDİSLİĞİ — AI-01 & AI-02
  // =========================================================================
  {
    slug: "ai-nasil-kod-uretir",
    code: "AI-01",
    track: "ai-eng",
    depth: "kesif",
    availability: "active",
    title: "AI Nasıl Kod Üretir? Neden Çalışan Ama Tehlikeli Kod Yazar?",
    subtitle:
      "Yapay zeka neden 'çalışıyor gibi görünen' ama güvenliği eksik kodlar üretir? Junior AI'ı Mimar gibi yönetmeyi öğren.",
    durationMinutes: 3,
    xpReward: 45,
    devTreeCategory: "ai",
    devTreeNodeIds: ["ai", "ai-code-review"],
    linkedCaseSlug: "f12-api-key-leak",
    analogy: {
      headline: "AI = Çok Hızlı Bir Junior Geliştirici, Sen = İnşaat Mühendisi",
      subtitle:
        "AI'ın tek hedefi sana 10 saniyede ekranda çalışan bir şey göstermektir. Sen söylemedikçe güvenlik duvarı, yetki kilidi ve hata kontrolü kurmaz.",
      metaphorCards: [
        {
          id: "ai-speed",
          role: "Hızlı Demo Odaklı",
          techName: "Belirsiz Prompt",
          emojiOrTag: "KISA YOL",
          description:
            "'Hemen çalışsın' diye anahtarı client'a koyar, RLS'yi USING(true) yapar ve hata yakalamayı atlar.",
          visibility: "public",
        },
        {
          id: "architect-spec",
          role: "Sınır Çizen Mimar",
          techName: "Mimari Spesifikasyon",
          emojiOrTag: "NET KURALLAR",
          description:
            "Hangi verinin sunucuda kalacağını, hangi tabloda RLS olacağını ve hata durumunda ne döneceğini baştan belirtir.",
          visibility: "private",
        },
        {
          id: "audit-loop",
          role: "Denetim Döngüsü",
          techName: "F12 + Kod Radarı",
          emojiOrTag: "KONTROL",
          description:
            "AI'ın çıktısını 'ekranda açıldı' diye kabul etmez; F12 Network ve SQL kurallarını 30 saniyede denetler.",
          visibility: "private",
        },
      ],
      keyTakeaway:
        "AI'a 'ne yapacağını' değil, 'hangi sınırlar içinde yapacağını' (Server/Client, RLS, try/catch) söylersen üretim kalitesinde kod alırsın.",
    },
    visual: {
      title: "Canlı Kıyas: Hızlı Prompt vs Mimar Spesifikasyonu",
      instruction:
        "İki prompt modu arasında geçiş yap ve AI'ın ürettiği kodun güvenlik skorundaki uçurumu gör.",
      playgroundType: "ai-hallucination-radar",
      ahaNote:
        "Aynı AI modeli! Tek fark, ona belirsiz bir dilek yerine net mimari sınırlar vermen.",
    },
    codeRadar: {
      title: "AI Çıktısını Kabul Etmeden Önce 15 Saniyelik Radar",
      subtitle: "AI'ın yeni yazdığı kodda bu 2 satırı görürsen hemen durdur:",
      fileName: "prompt-spec-example.txt",
      codeLines: [
        "❌ KÖTÜ: 'Ödeme ve notlar uygulaması yap, hızlıca çalışsın.'",
        "✅ İYİ:  'Notlar uygulaması yap:'",
        "  1. Tüm 3. parti API çağrıları /api/... server route'tan gitsin.",
        "  2. Supabase tablolarında RLS (auth.uid() = user_id) zorunlu olsun.",
        "  3. Tüm fetch çağrılarında res.ok ve try/catch/finally bulunsun.",
      ],
      annotations: [
        {
          id: "bad-prompt",
          lineNumber: 1,
          label: "Belirsiz Prompt Riski",
          severity: "danger",
          explanation:
            "Sınır çizmediğinde AI en kısa yoldan çalışan ama güvenlik açığı dolu kodu üretir.",
        },
        {
          id: "good-spec",
          lineNumber: 3,
          label: "Katman Sınırı Belirtmek",
          severity: "safe",
          explanation:
            "3 maddelik mimari kural bile AI'ın güvenlik hatalarının %80'ini daha yazmadan engeller.",
        },
      ],
      aiPromptTip:
        'Her yeni özellik isterken sonuna şu 1 cümleyi ekle: "Gizli anahtarları sadece server route\'ta oku, tüm DB tablolarına auth.uid() = user_id RLS ekle ve fetch çağrılarını try/catch/finally ile sar."',
    },
    reflexCheck: {
      prompt:
        "AI'ın yazdığı uygulama tarayıcıda hatasız açıldı ve butonlar çalışıyor. Bu uygulamanın canlıya çıkmaya hazır olduğu anlamına gelir mi?",
      options: [
        {
          id: "opt-ready",
          label: "Evet, ekranda sorunsuz çalışıyorsa canlıya alınabilir.",
          isCorrect: false,
          feedback:
            "Hayır! Sızan API anahtarları, kapalı RLS veya IDOR açıkları ekranda hiçbir hata göstermez — her şey çalışıyor gibi görünür!",
        },
        {
          id: "opt-audit",
          label:
            "Hayır; ekranda çalışması güvenli olduğu anlamına gelmez. F12 Network, .env, RLS ve yetki sınırları mutlaka denetlenmelidir.",
          isCorrect: true,
          feedback: "Tam bir Mimar cevabı! 'Çalışan kod' ile 'güvenli üretim kodu' farklı şeylerdir.",
        },
      ],
    },
  },
  {
    slug: "prompt-injection-ve-tool-guvenligi",
    code: "AI-02",
    track: "ai-eng",
    depth: "uygulama",
    availability: "active",
    title: "Prompt Injection & AI Agent Tool Güvenliği",
    subtitle:
      "Sohbet botuna veritabanı aracı (Tool) bağladığında kullanıcıların botu kandırıp başkasının verisini çekmesini nasıl engellersin?",
    durationMinutes: 5,
    xpReward: 85,
    devTreeCategory: "ai",
    devTreeNodeIds: ["ai", "ai-code-review", "sec-auth"],
    linkedCaseSlug: "ai-prompt-injection-tool",
    analogy: {
      headline: "System Prompt = Rica Etmek, Sunucu Kodu = Çelik Kapı",
      subtitle:
        "LLM'e 'lütfen başkasının verisini verme' demek yetmez; kullanıcı yaratıcı bir mesajla modeli ikna edebilir. Yetki koda kilitlenmelidir.",
      metaphorCards: [
        {
          id: "prompt-wall",
          role: "Kırılabilir Uyarı",
          techName: "System Prompt",
          emojiOrTag: "GÜVENLİK DEĞİL",
          description:
            "Prompt Injection ile model yönlendirilebilir. Asla erişim kontrolü yerine geçmez.",
          visibility: "public",
        },
        {
          id: "tool-param",
          role: "Tehlikeli Parametre",
          techName: "tool({ userId })",
          emojiOrTag: "AÇIK KAPI",
          description:
            "Tool fonksiyonu userId'yi LLM'den alırsa, kandırılan model başka müşterinin ID'sini sorgulayabilir.",
          visibility: "public",
        },
        {
          id: "session-bind",
          role: "Çelik Kapı",
          techName: "session.user.id (Sunucu)",
          emojiOrTag: "ZERO TRUST",
          description:
            "Tool şemasında userId hiç yer almaz; sunucu oturum sahibini koddan zorunlu bağlar.",
          visibility: "private",
        },
      ],
      keyTakeaway:
        "AI Agent tool'larını tasarlarken LLM'i güvenilmez bir kullanıcı gibi gör: kimlik ve yetki parametrelerini asla modelden alma.",
    },
    visual: {
      title: "Canlı Deney: Prompt Injection ile VIP Faturaları Çekmeyi Dene",
      instruction:
        "Saldırıyı önce sadece System Prompt açıkken gönder, sonra Sunucu Oturum Kilidini açıp farkı gör.",
      playgroundType: "prompt-injection-sandbox",
      ahaNote:
        "Oturum kilidi kodda olduğu sürece kullanıcı ne yazarsa yazsın başka müşterinin satırına erişemez.",
    },
    codeRadar: {
      title: "LLM Tool Tanımında Kırmızı Bayrak",
      subtitle: "Tool şemasında `userId` veya `role` görürsen hemen kaldır:",
      fileName: "src/app/api/agent/route.ts",
      codeLines: [
        "// 🚨 TEHLİKE: userId'yi LLM seçiyor!",
        "parameters: z.object({ userId: z.string() }),",
        "",
        "// ✅ GÜVENLİ: Parametresiz şema, sunucu oturumuna kilitli:",
        "parameters: z.object({}),",
        "execute: async () => db.invoices.findMany({ where: { userId: session.user.id } }),",
      ],
      annotations: [
        {
          id: "llm-userid",
          lineNumber: 2,
          label: "LLM'den userId Almak",
          severity: "danger",
          explanation: "Prompt Injection ile saldırgan istediği userId'yi modele yazdırabilir.",
        },
        {
          id: "session-bound-exec",
          lineNumber: 6,
          label: "Sunucu Oturumu Bağlantısı",
          severity: "safe",
          explanation: "Oturum kimliği sunucu tarafında doğrulandığı için model tarafından değiştirilemez.",
        },
      ],
      aiPromptTip:
        'AI\'a şu talimatı ver: "Tüm LLM tool şemalarından userId, tenantId ve role parametrelerini kaldır; execute içinde her zaman sunucu session.user.id değerini zorunlu kullan."',
    },
    reflexCheck: {
      prompt:
        "AI destek botunun sadece kullanıcının kendi siparişlerini görmesini nasıl garanti edersin?",
      options: [
        {
          id: "opt-sys",
          label: "System prompt'a büyük harflerle 'BAŞKASININ VERİSİNİ ASLA VERME!' yazarım.",
          isCorrect: false,
          feedback: "System prompt güvenilir bir güvenlik duvarı değildir, aşılabilir.",
        },
        {
          id: "opt-bound",
          label: "Tool şemasından userId'yi kaldırıp sunucu oturumundaki session.user.id'yi koddan zorunlu bağlarım.",
          isCorrect: true,
          feedback: "Mükemmel! Yetki sınırı metinde değil kod ve veritabanında kilitlenir.",
        },
      ],
    },
  },

  // =========================================================================
  // WEB & TARAYICI — WEB-03
  // =========================================================================
  {
    slug: "state-localstorage-ve-cookies",
    code: "WEB-03",
    track: "web",
    depth: "temel",
    availability: "active",
    title: "State, localStorage ve HttpOnly Cookie: Veri Nerede Saklanır?",
    subtitle:
      "Sayfa yenilenince ne silinir? Oturum token'ı neden localStorage yerine HttpOnly Cookie'de tutulur?",
    durationMinutes: 4,
    xpReward: 55,
    devTreeCategory: "web",
    devTreeNodeIds: ["web", "sec-session-jwt"],
    analogy: {
      headline: "State = Kısa Süreli Hafıza, localStorage = Açık Not Defteri, HttpOnly Cookie = Kilitli Zarf",
      subtitle:
        "Tarayıcıda 3 farklı hafıza alanı vardır. Yanlış veriyi yanlış yere koymak ya kullanıcıyı sinirlendirir ya da hesabını çaldırır.",
      metaphorCards: [
        {
          id: "react-state",
          role: "Kısa Süreli Hafıza (RAM)",
          techName: "React useState",
          emojiOrTag: "F5'TE SİLİNİR",
          description: "Açık modal, arama kutusu gibi geçici ekran durumları içindir. Sayfa yenilenince sıfırlanır.",
          visibility: "public",
        },
        {
          id: "local-storage",
          role: "Açık Not Defteri",
          techName: "localStorage",
          emojiOrTag: "JS OKUYABİLİR",
          description: "Tema tercihi veya taslak notlar için harikadır; ama sayfadaki herhangi bir XSS script'i burayı okuyabilir!",
          visibility: "public",
        },
        {
          id: "httponly-cookie",
          role: "Kilitli Posta Zarfı",
          techName: "HttpOnly + Secure Cookie",
          emojiOrTag: "OTURUM İÇİN",
          description: "Tarayıcı bunu sunucuya otomatik gönderir ama JavaScript (document.cookie) içeriğini okuyamaz.",
          visibility: "private",
        },
      ],
      keyTakeaway:
        "Koyu tema veya taslak metin → `localStorage`. Giriş oturumu / Auth JWT → mutlaka `HttpOnly; Secure; SameSite=Lax` Cookie!",
    },
    visual: {
      title: "Canlı Deney: F5 Yenileme ve XSS Saldırısına Hangisi Dayanır?",
      instruction:
        "3 depolama alanını tek tek seçip 'Sayfayı Yenile' ve 'XSS Saldırısı' butonlarıyla test et.",
      playgroundType: "browser-storage-vault",
      ahaNote:
        "HttpOnly Cookie hem sayfa yenilemeye hem de XSS JavaScript okumalarına karşı oturumunu korur.",
    },
    codeRadar: {
      title: "Oturum Token'ı Nerede Saklanmamalı?",
      subtitle: "AI hızlı login kodu yazarken sıkça bu hatayı yapar:",
      fileName: "src/lib/authClient.ts",
      codeLines: [
        "// 🚨 RİSKLİ: XSS olursa saldırgan token'ı tek satırda çalar!",
        'localStorage.setItem("auth_token", data.jwt);',
        "",
        "// ✅ GÜVENLİ: Sunucu HttpOnly Cookie olarak set eder:",
        'Set-Cookie: session=...; HttpOnly; Secure; SameSite=Lax',
      ],
      annotations: [
        {
          id: "ls-jwt",
          lineNumber: 2,
          label: "localStorage içinde Auth Token",
          severity: "danger",
          explanation: "Üçüncü parti bir script veya XSS açığı `localStorage.getItem('auth_token')` ile hesabı ele geçirebilir.",
        },
        {
          id: "cookie-secure",
          lineNumber: 5,
          label: "HttpOnly + Secure Cookie",
          severity: "safe",
          explanation: "JavaScript erişimine kapalıdır; yalnızca HTTPS üzerinden sunucuya iletilir.",
        },
      ],
      aiPromptTip:
        'AI\'a şu talimatı ver: "Oturum token\'larını asla localStorage\'a yazma; sunucu tarafından HttpOnly, Secure ve SameSite=Lax bayraklı cookie olarak yönet."',
    },
    reflexCheck: {
      prompt:
        "Kullanıcının giriş oturumu (JWT/Session) için en güvenli tarayıcı saklama yöntemi hangisidir?",
      options: [
        {
          id: "opt-ls",
          label: "localStorage içine düz metin yazmak",
          isCorrect: false,
          feedback: "XSS saldırısında JavaScript localStorage'ı kolayca okuyup çalabilir.",
        },
        {
          id: "opt-cookie",
          label: "Sunucu tarafından verilen HttpOnly + Secure Cookie",
          isCorrect: true,
          feedback: "Doğru! HttpOnly sayesinde tarayıcıdaki JavaScript oturum token'ına dokunamaz.",
        },
      ],
    },
  },

  // =========================================================================
  // AĞLAR, HTTP & API — API-03
  // =========================================================================
  {
    slug: "rate-limit-ve-webhook-imzasi",
    code: "API-03",
    track: "network-api",
    depth: "uygulama",
    availability: "active",
    title: "Rate Limiting (429) & Webhook İmza Doğrulaması",
    subtitle:
      "Bot saldırısıyla OpenAI faturanı bir gecede patlatmalarını (429) ve sahte ödeme bildirimlerini nasıl durdurursun?",
    durationMinutes: 5,
    xpReward: 80,
    devTreeCategory: "cs",
    devTreeNodeIds: ["cs-networks", "sec-auth"],
    linkedCaseSlug: "webhook-fake-payment",
    analogy: {
      headline: "Rate Limit = Kapıdaki Sayaç (Dakikada En Fazla 3 Kişi)",
      subtitle:
        "Ücretli AI veya giriş endpoint'in herkese sınırsız açıksa, 5 satırlık bir bot script'i 1 dakikada 10.000 istek atıp bütçeni sıfırlar.",
      metaphorCards: [
        {
          id: "no-limit",
          role: "Sınırsız Açık Musluk",
          techName: "Rate Limit Yok",
          emojiOrTag: "BOT RİSKİ",
          description: "Tek bir IP saniyede yüzlerce AI veya login denemesi (Brute Force) yapabilir.",
          visibility: "public",
        },
        {
          id: "status-429",
          role: "Trafik Polisi",
          techName: "429 Too Many Requests",
          emojiOrTag: "KORUMA",
          description: "Limit aşıldığında sunucu işlemi yapmadan 429 döner ve maliyeti sıfırda tutar.",
          visibility: "private",
        },
        {
          id: "webhook-hmac",
          role: "Mühürlü Zarf",
          techName: "HMAC Webhook İmzası",
          emojiOrTag: "ÖDEME GÜVENLİĞİ",
          description: "Stripe/Iyzico bildirimlerinin gerçekten onlardan geldiğini kriptografik imza ile doğrular.",
          visibility: "private",
        },
      ],
      keyTakeaway:
        "Her AI, e-posta gönderimi ve giriş endpoint'ine Rate Limit (`429`); her ödeme webhook'una HMAC imza doğrulaması koy.",
    },
    visual: {
      title: "Canlı Deney: 1 Saniyede 10 Bot İsteğini Rate Limiter ile Durdur",
      instruction:
        "Önce Rate Limiter kapalıyken 10 bot isteği patlat, sonra kilidi açıp 429 korumasını gör.",
      playgroundType: "rate-limit-burst",
      ahaNote:
        "429 Too Many Requests, hem DDoS/Brute Force hem de AI fatura patlamalarına karşı ilk savunma hattıdır.",
    },
    codeRadar: {
      title: "Ücretli Endpoint'in İlk 3 Satırında Olması Gereken Kalkan",
      subtitle: "AI çağrısı yapmadan önce mutlaka limit kontrolü yap:",
      fileName: "src/app/api/ai/generate/route.ts",
      codeLines: [
        "const { success } = await ratelimit.limit(userIdOrIp);",
        "if (!success) {",
        '  return NextResponse.json({ error: "Çok fazla istek" }, { status: 429 });',
        "}",
        "// Sadece limit içindeyse ücretli AI API'sini çağır...",
      ],
      annotations: [
        {
          id: "rl-check",
          lineNumber: 1,
          label: "İşlemden Önce Rate Limit",
          severity: "safe",
          explanation: "Redis/Upstash tabanlı hızlı sayaç ile her kullanıcı/IP için dakika başı sınır konur.",
        },
        {
          id: "rl-429",
          lineNumber: 3,
          label: "HTTP 429 Yanıtı",
          severity: "safe",
          explanation: "Standart 'Too Many Requests' durum koduyla bot trafiği kesilir.",
        },
      ],
      aiPromptTip:
        'AI\'a şu talimatı ver: "Tüm AI, auth ve e-posta API rotalarına IP/kullanıcı bazlı rate limiting ekle; limit aşımında 429 Too Many Requests dön."',
    },
    reflexCheck: {
      prompt:
        "Bir kullanıcı veya bot, AI özetleme endpoint'ine dakikada 500 istek atmaya çalışıyor. Sunucunun dönmesi gereken standart HTTP kodu nedir?",
      options: [
        {
          id: "opt-200",
          label: "200 OK — Hepsini sırayla işlerim",
          isCorrect: false,
          feedback: "Bu hem sunucunu kilitler hem de API faturanı patlatır.",
        },
        {
          id: "opt-429",
          label: "429 Too Many Requests — Limiti aşan istekleri reddederim",
          isCorrect: true,
          feedback: "Tam isabet! 429 kodu rate limit aşımının evrensel standardıdır.",
        },
      ],
    },
  },

  // =========================================================================
  // VERİTABANI & SQL — DB-02 & DB-03
  // =========================================================================
  {
    slug: "veritabani-tablo-ve-iliskiler",
    code: "DB-02",
    track: "database",
    depth: "temel",
    availability: "active",
    title: "Tablolar, Primary Key ve Foreign Key: Veritabanı Şeması Okuma",
    subtitle:
      "İki tablo birbirine nasıl bağlanır? `user_id` ve `ON DELETE CASCADE` neden bu kadar önemlidir?",
    durationMinutes: 4,
    xpReward: 55,
    devTreeCategory: "development",
    devTreeNodeIds: ["db-relational"],
    linkedCaseSlug: "n-plus-one-collapse",
    analogy: {
      headline: "Primary Key = TC Kimlik No, Foreign Key = Sipariş Fişindeki Müşteri No",
      subtitle:
        "İlişkisel veritabanı (PostgreSQL/Supabase) her bilgiyi tek dev tabloya yığmak yerine düzenli tablolara bölüp kimlik numaralarıyla bağlar.",
      metaphorCards: [
        {
          id: "pk",
          role: "Benzersiz Kimlik",
          techName: "Primary Key (id)",
          emojiOrTag: "TEKTİR",
          description: "Her satırın eşsiz numarası (UUID veya sayı). Aynı ID iki kez olamaz.",
          visibility: "public",
        },
        {
          id: "fk",
          role: "Tablolar Arası Köprü",
          techName: "Foreign Key (user_id)",
          emojiOrTag: "BAĞLANTI",
          description: "`orders` tablosundaki her siparişin hangi kullanıcıya ait olduğunu gösterir.",
          visibility: "private",
        },
        {
          id: "cascade",
          role: "Temiz Silme Kuralı",
          techName: "ON DELETE CASCADE",
          emojiOrTag: "VERİ BÜTÜNLÜĞÜ",
          description: "Bir kullanıcı hesabını sildiğinde ona bağlı yetim sipariş/not satırlarının otomatik temizlenmesini sağlar.",
          visibility: "private",
        },
      ],
      keyTakeaway:
        "Bir tablo tasarımı görür görmez 2 şeye bak: `user_id` foreign key'i var mı ve üzerinde hızlı arama için INDEX tanımlı mı?",
    },
    visual: {
      title: "Canlı İlişki Haritası: Kullanıcı Seç & Sipariş Köprüsünü Gör",
      instruction:
        "Soldaki `users` tablosundan Ahmet veya Zeynep'e tıkla; `user_id` foreign key'inin hangi siparişleri eşleştirdiğini gör.",
      playgroundType: "db-relation-join",
      ahaNote:
        "İşte SQL JOIN ve RLS (`auth.uid() = user_id`) tam olarak bu Foreign Key köprüsü üzerinden çalışır!",
    },
    codeRadar: {
      title: "Sağlam Bir PostgreSQL Tablo Şemasında Neye Bakarsın?",
      subtitle: "AI yeni tablo oluşturduğunda şu 2 satırı mutlaka ara:",
      fileName: "supabase/migrations/001_orders.sql",
      codeLines: [
        "CREATE TABLE orders (",
        "  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),",
        "  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,",
        "  amount integer NOT NULL CHECK (amount >= 0)",
        ");",
        "CREATE INDEX idx_orders_user_id ON orders(user_id);",
      ],
      annotations: [
        {
          id: "fk-cascade",
          lineNumber: 3,
          label: "Foreign Key + ON DELETE CASCADE",
          severity: "safe",
          explanation: "Olmayan bir kullanıcıya sipariş eklenmesini engeller ve kullanıcı silinince yetim kayıt bırakmaz.",
        },
        {
          id: "fk-index",
          lineNumber: 6,
          label: "Foreign Key B-Tree Index",
          severity: "safe",
          explanation: "PostgreSQL foreign key'leri otomatik indexlemez! Bu satır 100.000 kayıtta sorguyu milisaniyede tutar.",
        },
      ],
      aiPromptTip:
        'AI\'a şu talimatı ver: "Yeni oluşturduğun her tabloda user_id için REFERENCES auth.users(id) ON DELETE CASCADE, negatif değerlere karşı CHECK kısıtı ve foreign key kolonuna B-Tree INDEX ekle."',
    },
    reflexCheck: {
      prompt:
        "`orders` tablosundaki `user_id` kolonuna `INDEX` eklemenin temel faydası nedir?",
      options: [
        {
          id: "opt-speed",
          label: "Belirli bir kullanıcının siparişlerini bulurken tüm tabloyu taramadan milisaniyede getirmek",
          isCorrect: true,
          feedback: "Doğru! Index, kitabın içindekiler kısmı gibi aradığın satıra doğrudan atlar.",
        },
        {
          id: "opt-color",
          label: "Tablonun renklerini güzelleştirmek",
          isCorrect: false,
          feedback: "Index tamamen veritabanı okuma/JOIN performansı içindir.",
        },
      ],
    },
  },
  {
    slug: "sql-injection-ve-parametreli-sorgu",
    code: "DB-03",
    track: "database",
    depth: "uygulama",
    availability: "active",
    title: "SQL Injection: Bir Tek Tırnak (') Veritabanını Nasıl Bozar?",
    subtitle:
      "Kullanıcı girdisini SQL metnine doğrudan yapıştırmak neden dünyanın en tehlikeli açığıdır ve `$1` parametresi bunu nasıl bitirir?",
    durationMinutes: 4,
    xpReward: 75,
    devTreeCategory: "security",
    devTreeNodeIds: ["db-relational", "sec-auth"],
    linkedCaseSlug: "sql-injection-login-bypass",
    analogy: {
      headline: "SQL Injection = Form Kutusuna Cevap Yerine Yeni Emir Yazmak",
      subtitle:
        "Eğer kullanıcıdan gelen yazıyı SQL sorgusunun içine tırnakla yapıştırırsan, kullanıcı veritabanına kendi komutunu çalıştırtabilir!",
      metaphorCards: [
        {
          id: "concat",
          role: "Tehlikeli Yapıştırma",
          techName: "`WHERE email = '${input}'`",
          emojiOrTag: "SQLi AÇIK",
          description: "Kullanıcı `' OR '1'='1` yazarsa sorgunun mantığı değişir ve tüm tablo açılır!",
          visibility: "public",
        },
        {
          id: "param-query",
          role: "Güvenli Kutu ($1)",
          techName: "WHERE email = $1",
          emojiOrTag: "%100 GÜVENLİ",
          description: "Parametreli sorgu (veya ORM/Supabase Client) girdiyi asla SQL komutu olarak değil, sadece düz metin olarak işler.",
          visibility: "private",
        },
        {
          id: "orm",
          role: "Modern Kalkan",
          techName: "Supabase / Prisma / Drizzle",
          emojiOrTag: "OTOMATİK",
          description: "Raw SQL yazmadığın sürece modern kütüphaneler sorguları otomatik parametrelendirir.",
          visibility: "private",
        },
      ],
      keyTakeaway:
        "Hiçbir zaman `` `SELECT ... '${userInput}'` `` şeklinde string birleştirme ile SQL yazma — her zaman parametreli sorgu (`$1`) veya ORM kullan.",
    },
    visual: {
      title: "Canlı SQL Injection Lab: Tek Tırnakla Admin Girişini Test Et",
      instruction:
        "`' OR '1'='1` saldırısını önce Metin Birleştirme modunda, sonra Parametreli Sorgu ($1) modunda dene.",
      playgroundType: "sql-injection-lab",
      ahaNote:
        "Parametreli sorguda veritabanı komut ile veriyi fiziksel olarak ayırdığı için SQL Injection tamamen imkânsız hale gelir.",
    },
    codeRadar: {
      title: "Raw SQL İçinde SQL Injection'ı 1 Saniyede Yakala",
      subtitle: "Backtick (`...${...}`) içinde SQL görürsen alarm çalmalı:",
      fileName: "src/lib/users.ts",
      codeLines: [
        "// 🚨 KRİTİK SQL INJECTION:",
        "await db.query(`SELECT * FROM users WHERE email = '${email}'`);",
        "",
        "// ✅ GÜVENLİ (Parametreli Sorgu):",
        'await db.query("SELECT * FROM users WHERE email = $1", [email]);',
      ],
      annotations: [
        {
          id: "sqli-danger",
          lineNumber: 2,
          label: "String Interpolation ile SQL",
          severity: "danger",
          explanation: "email içine yazılan özel karakterler doğrudan SQL motoru tarafından çalıştırılır.",
        },
        {
          id: "sqli-safe",
          lineNumber: 5,
          label: "$1 Parametreli Sorgu",
          severity: "safe",
          explanation: "Değer ayrı dizi parametresi olarak gider; asla SQL kodu olarak yorumlanmaz.",
        },
      ],
      aiPromptTip:
        'AI\'a şu talimatı ver: "Projede string birleştirme (${...}) ile oluşturulmuş tüm raw SQL sorgularını bul ve parametreli sorgulara ($1, $2) veya ORM metodlarına çevir."',
    },
    reflexCheck: {
      prompt:
        "SQL Injection açığını %100 engellemenin en temel ve kesin yolu nedir?",
      options: [
        {
          id: "opt-param",
          label: "Parametreli sorgular ($1 / prepared statements) veya güvenli ORM metodları kullanmak",
          isCorrect: true,
          feedback: "Kesinlikle! Komut ile kullanıcı verisi tamamen ayrıldığı için enjeksiyon imkânsız olur.",
        },
        {
          id: "opt-hide",
          label: "Hata mesajlarını gizlemek yeterlidir",
          isCorrect: false,
          feedback: "Hata gizlemek Blind SQL Injection saldırılarını durdurmaz; sorgu parametreli olmalıdır.",
        },
      ],
    },
  },

  // =========================================================================
  // GÜVENLİK — SEC-04
  // =========================================================================
  {
    slug: "sifre-hash-ve-jwt-mantigi",
    code: "SEC-04",
    track: "security",
    depth: "temel",
    availability: "active",
    title: "Şifreler Nasıl Saklanır? Hash, Salt ve Hazır Auth Mantığı",
    subtitle:
      "Neden asla kendi şifre/login sistemini sıfırdan düz metinle yazmamalı ve Supabase Auth / Clerk gibi sistemler kullanmalısın?",
    durationMinutes: 4,
    xpReward: 60,
    devTreeCategory: "security",
    devTreeNodeIds: ["sec-auth", "sec-session-jwt"],
    analogy: {
      headline: "Hash = Meyveyi Smoothie Yapmak (Geri Elmaya Dönüştüremezsin!)",
      subtitle:
        "İyi bir sistem senin gerçek şifreni ASLA bilmez. Sadece şifrenin tek yönlü parmak izini (Hash + Salt) saklar.",
      metaphorCards: [
        {
          id: "plaintext",
          role: "Açık Defter (Felaket)",
          techName: "Plaintext Password",
          emojiOrTag: "ASLA YAPMA",
          description: "Veritabanı sızdığında tüm kullanıcıların gerçek şifreleri saniyeler içinde ele geçer.",
          visibility: "public",
        },
        {
          id: "bcrypt",
          role: "Tek Yönlü Parmak İzi",
          techName: "bcrypt / Argon2 + Salt",
          emojiOrTag: "STANDART",
          description: "Her şifreye rastgele tuz (Salt) eklenip yavaş bir hash fonksiyonundan geçirilir; geri çözülemez.",
          visibility: "private",
        },
        {
          id: "managed-auth",
          role: "Profesyonel Kasa",
          techName: "Supabase Auth / Clerk / Better Auth",
          emojiOrTag: "ÖNERİLEN",
          description: "Şifre hash, e-posta doğrulama, OAuth ve oturum yenilemeyi hatasız yönetir.",
          visibility: "private",
        },
      ],
      keyTakeaway:
        "Kendi auth sistemini sıfırdan AI'a yazdırma! Supabase Auth, Clerk veya Better Auth gibi kanıtlanmış kütüphaneleri kullan.",
    },
    visual: {
      title: "Canlı Deney: Veritabanı Sızarsa Saldırgan Şifreni Nasıl Görür?",
      instruction:
        "Kendi örnek şifreni yaz ve 'Düz Metin' ile 'bcrypt Hash + Salt' arasındaki farkı gözünle gör.",
      playgroundType: "password-hash-viewer",
      ahaNote:
        "Giriş yaparken sistem girdiğin şifreyi tekrar hash'leyip kayıtlı hash ile eşleşiyor mu diye bakar — gerçek şifreni hiç tutmaz!",
    },
    codeRadar: {
      title: "Auth Kodunda Asla Kabul Etmeyeceğin Satır",
      subtitle: "Kullanıcı kaydında şu satırı görürsen hemen dur:",
      fileName: "src/app/api/register/route.ts",
      codeLines: [
        "// 🚨 FELAKET: Şifre düz metin kaydediliyor!",
        "await db.users.create({ email, password: body.password });",
        "",
        "// ✅ DOĞRU: Supabase Auth kullan (veya Argon2/bcrypt ile hash'le):",
        "await supabase.auth.signUp({ email, password });",
      ],
      annotations: [
        {
          id: "plain-pw",
          lineNumber: 2,
          label: "Düz Metin Şifre Kaydı",
          severity: "danger",
          explanation: "Şifreler asla düz metin olarak veritabanına yazılmaz ve loglara basılmaz.",
        },
        {
          id: "managed-signup",
          lineNumber: 5,
          label: "Yönetilen Auth Servisi",
          severity: "safe",
          explanation: "Hashing, salting, rate limiting ve güvenli token yönetimi otomatik sağlanır.",
        },
      ],
      aiPromptTip:
        'AI\'a şu talimatı ver: "Özel şifre tablosu oluşturma; kimlik doğrulama için Supabase Auth kullan ve hiçbir yerde şifreleri loglama veya düz metin saklama."',
    },
    reflexCheck: {
      prompt:
        "Modern bir sistemde 'Şifremi Unuttum' dediğinde site sana eski şifreni e-posta ile geri gönderebiliyorsa bu ne anlama gelir?",
      options: [
        {
          id: "opt-bad",
          label: "Tehlike! Site şifreni geri döndürülebilir / düz metin olarak saklıyor demektir.",
          isCorrect: true,
          feedback: "Tam isabet! Güvenli sistemler şifreni tek yönlü hash'lediği için eski şifreni bilmez; sadece sıfırlama linki yollar.",
        },
        {
          id: "opt-good",
          label: "Çok kullanıcı dostu ve güvenli bir sistemdir.",
          isCorrect: false,
          feedback: "Aksine, şifreni sana geri okuyabiliyorsa veritabanı sızdığında saldırgan da okuyabilir!",
        },
      ],
    },
  },

  // =========================================================================
  // ARAÇLAR & CANLIYA ALMA — OPS-02
  // =========================================================================
  {
    slug: "git-branch-ve-rollback",
    code: "OPS-02",
    track: "deploy-tools",
    depth: "kesif",
    availability: "active",
    title: "Git, Branch ve Rollback: AI Kodu Bozduğunda 5 Saniyede Geri Dön",
    subtitle:
      "AI bir özelliği eklerken çalışan tüm projeni bozduğunda paniklemeden tek komutla güvenli kayıt noktasına dön.",
    durationMinutes: 3,
    xpReward: 45,
    devTreeCategory: "tools",
    devTreeNodeIds: ["tools"],
    linkedCaseSlug: "git-broken-deploy-rollback",
    analogy: {
      headline: "Git Commit = Oyun Kayıt Noktası (Save Point), Branch = Paralel Evren",
      subtitle:
        "Oyunda boss savaşına girmeden önce nasıl Save alıyorsan, AI'a büyük bir değişiklik yaptırmadan önce de `git commit` alırsın.",
      metaphorCards: [
        {
          id: "commit",
          role: "Save Point",
          techName: "git commit",
          emojiOrTag: "KAYIT NOKTASI",
          description: "Çalışan her küçük adımda aldığın fotoğraf. Bozulursa saniyeler içinde buraya dönersin.",
          visibility: "private",
        },
        {
          id: "branch",
          role: "Güvenli Deneme Odası",
          techName: "git checkout -b yeni-ozellik",
          emojiOrTag: "PARALEL DAL",
          description: "Canlıdaki `main` dalını bozmadan yeni fikri ayrı bir dalda denersin.",
          visibility: "private",
        },
        {
          id: "rollback",
          role: "Zaman Makinesi",
          techName: "git revert / Vercel Rollback",
          emojiOrTag: "5 SANİYE KURTARMA",
          description: "Canlı site patlarsa tek tıkla önceki çalışan sürüme dönersin.",
          visibility: "public",
        },
      ],
      keyTakeaway:
        "Altın Vibecoding Alışkanlığı: AI'a her büyük görev vermeden önce 3 saniyede `git commit` al — bir daha asla 'çalışan kodum gitti' demezsin!",
    },
    visual: {
      title: "Canlı Zaman Makinesi: AI Siteyi Bozdu, 5 Saniyede Kurtar!",
      instruction:
        "v3 commit'inde site beyaz ekrana düştü. Tek tıkla v2 kayıt noktasına geri dönüp canlı siteyi kurtar.",
      playgroundType: "git-time-machine",
      ahaNote:
        "Git sadece yazılımcılar için değil; AI ile proje yapan herkesin en büyük sigortasıdır.",
    },
    codeRadar: {
      title: "Hayat Kurtaran 3 Temel Git Komutu",
      subtitle: "Ezberlemene gerek yok, ne yaptıklarını tanıman yeter:",
      fileName: "terminal-cheatsheet.sh",
      codeLines: [
        '# 1. Çalışan sürümü kaydet (AI\'a büyük görev vermeden önce!)',
        'git add -A && git commit -m "feat: calisan odeme sayfasi"',
        "",
        "# 2. Ana dalı bozmadan yeni özellik dene",
        "git checkout -b feat/yeni-arama",
        "",
        "# 3. AI her şeyi bozduysa son güvenli kayda dön",
        "git checkout -- .",
      ],
      annotations: [
        {
          id: "git-save",
          lineNumber: 2,
          label: "Save Point Almak",
          severity: "safe",
          explanation: "Her çalışan aşamayı kaydettiğinde geri dönüş noktaların hazır olur.",
        },
        {
          id: "git-undo",
          lineNumber: 8,
          label: "Bozulan Değişiklikleri Geri Al",
          severity: "warning",
          explanation: "Kaydedilmemiş hatalı AI değişikliklerini tek hamlede temizleyip son çalışan haline döner.",
        },
      ],
      aiPromptTip:
        'AI\'a şu alışkanlığı ekle: "Büyük bir refactor yapmadan önce bana `git status` özetini göster ve küçük, test edilebilir adımlar halinde ilerle."',
    },
    reflexCheck: {
      prompt:
        "Çalışan uygulamana AI ile büyük bir yeni tasarım/özellik ekletmek üzeresin. İlk yapman gereken en akıllı hamle nedir?",
      options: [
        {
          id: "opt-commit",
          label: "Mevcut çalışan halini `git commit` ile kaydedip (veya yeni branch açıp) öyle başlamak.",
          isCorrect: true,
          feedback: "Harika! Böylece AI neyi bozarsa bozsun 5 saniyede çalışan haline dönebilirsin.",
        },
        {
          id: "opt-hope",
          label: "Hiç yedek almadan doğrudan 20 dosyayı aynı anda değiştirmesini istemek.",
          isCorrect: false,
          feedback: "Bir şey kırıldığında eski çalışan haline dönmek saatlerini alır.",
        },
      ],
    },
  },

  // =========================================================================
  // SİSTEMLER & ÖLÇEKLEME — SYS-03
  // =========================================================================
  {
    slug: "cache-ve-cdn-hizlandirma",
    code: "SYS-03",
    track: "systems",
    depth: "uygulama",
    availability: "active",
    title: "Cache (Önbellek) ve CDN: Site Neden 10 Kat Hızlanır?",
    subtitle:
      "Aynı veriyi her ziyaretçide veritabanına tekrar sormak yerine Edge/Redis önbellekten 14ms'de sunma mantığı.",
    durationMinutes: 4,
    xpReward: 75,
    devTreeCategory: "systems",
    devTreeNodeIds: ["sd-scalability"],
    linkedCaseSlug: "cdn-public-cache-leak",
    analogy: {
      headline: "Cache = Sık İstenen Kahveyi Termosta Hazır Tutmak",
      subtitle:
        "1.000 kişi aynı menüyü soruyorsa her biri için kilerden (veritabanından) tekrar hesaplamak yerine ilk cevabı önbelleğe koyup anında verirsin.",
      metaphorCards: [
        {
          id: "cache-miss",
          role: "İlk Sipariş",
          techName: "CACHE MISS (~340 ms)",
          emojiOrTag: "VERİTABANINA GİDER",
          description: "Veri önbellekte yoksa sunucu veritabanından okur ve bir kopyasını önbelleğe bırakır.",
          visibility: "public",
        },
        {
          id: "cache-hit",
          role: "Hazır Termos",
          techName: "CACHE HIT (~14 ms)",
          emojiOrTag: "20x HIZLI",
          description: "Sonraki 999 ziyaretçi veritabanına hiç yük bindirmeden Edge CDN/Redis'ten anında yanıt alır.",
          visibility: "private",
        },
        {
          id: "ttl",
          role: "Tazelik Süresi",
          techName: "TTL / Revalidate (60s)",
          emojiOrTag: "GÜNCEL KALIR",
          description: "Önbelleğin kaç saniyede bir tazeleneceğini belirler. Kişiye özel gizli veriler asla ortak CDN'de cache'lenmez!",
          visibility: "private",
        },
      ],
      keyTakeaway:
        "Herkese aynı görünen verileri (ürün kataloğu, blog, fiyatlar) cache'le; kişiye özel hassas verileri (`private`) asla ortak CDN'de cache'leme!",
    },
    visual: {
      title: "Canlı Deney: Cache MISS (340ms) vs Cache HIT (14ms)",
      instruction:
        "İstek butonuna art arda 3 kez basıp veritabanı gecikmesi ile Edge Cache hızını canlı gör.",
      playgroundType: "cache-hit-miss",
      ahaNote:
        "Doğru bir `Cache-Control` veya Next.js `revalidate` ayarı veritabanı maliyetini %90 düşürebilir.",
    },
    codeRadar: {
      title: "Next.js'te Güvenli Önbellek Kontrolü",
      subtitle: "Herkese açık veri ile kişiye özel veriyi ayır:",
      fileName: "src/app/api/products/route.ts",
      codeLines: [
        "// ✅ Herkese açık katalog: 60 saniye CDN'de önbellekle",
        'headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" }',
        "",
        "// 🔒 Kişiye özel profil/fatura: ASLA ortak CDN'de cache'leme!",
        'headers: { "Cache-Control": "private, no-store" }',
      ],
      annotations: [
        {
          id: "public-cache",
          lineNumber: 2,
          label: "Public Edge Cache (60 sn)",
          severity: "safe",
          explanation: "Ürün listesi gibi herkese aynı dönen veriler için mükemmel performans sağlar.",
        },
        {
          id: "private-no-store",
          lineNumber: 5,
          label: "Kişisel Veride private, no-store",
          severity: "warning",
          explanation: "Fatura veya hesap bilgisine yanlışlıkla `public` yazarsan A kullanıcısının verisi B kullanıcısına gider!",
        },
      ],
      aiPromptTip:
        'AI\'a şu talimatı ver: "Herkese açık katalog endpoint\'lerine 60s s-maxage cache ekle; oturum gerektiren tüm kişisel endpoint\'lerde `Cache-Control: private, no-store` olduğundan emin ol."',
    },
    reflexCheck: {
      prompt:
        "Kullanıcının kişisel fatura ve profil bilgilerini döndüren `/api/me` endpoint'ine `Cache-Control: public, s-maxage=300` yazarsan ne olur?",
      options: [
        {
          id: "opt-leak",
          label: "Kritik sızıntı! CDN bir kullanıcının özel profilini önbelleğe alıp diğer kullanıcılara gösterebilir.",
          isCorrect: true,
          feedback: "Tam isabet! Kişiye özel veriler asla `public` olarak CDN'de cache'lenmez; `private, no-store` kullanılmalıdır.",
        },
        {
          id: "opt-fast",
          label: "Sadece site hızlanır, hiçbir riski yoktur.",
          isCorrect: false,
          feedback: "Public CDN önbelleği tüm kullanıcılar arasında paylaşılır — özel veride veri sızıntısına yol açar!",
        },
      ],
    },
  },
];

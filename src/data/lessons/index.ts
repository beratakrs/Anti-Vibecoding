import type {
  LearningPath,
  LessonDepth,
  LessonDepthMeta,
  LessonModule,
  LessonTrackId,
  LessonTrackMeta,
} from "@/types/lesson";
import { EXTENDED_LESSONS } from "./extendedLessons";

export const LESSON_DEPTH_ORDER: LessonDepth[] = [
  "kesif",
  "temel",
  "uygulama",
  "derinlik",
];

export const LESSON_DEPTHS: Record<LessonDepth, LessonDepthMeta> = {
  kesif: {
    depth: "kesif",
    label: "Keşif",
    shortTag: "KEŞİF · SIFIR KOD",
    description:
      "Kod yazmadan sistemlerin arka planda nasıl çalıştığını görsel zihinsel modellerle kavra.",
    badgeClass: "border-emerald-400/35 bg-emerald-500/12 text-emerald-200",
  },
  temel: {
    depth: "temel",
    label: "Temel",
    shortTag: "TEMEL · HATA AVI",
    description:
      "HTTP durum kodlarını, F12 loglarını ve canlıya alma akışını okuyarak sorunları teşhis et.",
    badgeClass: "border-sky-400/35 bg-sky-500/12 text-sky-200",
  },
  uygulama: {
    depth: "uygulama",
    label: "Uygulama",
    shortTag: "UYGULAMA · GÜVENLİK",
    description:
      "Gerçek kullanıcı alan sistemlerde RLS, IDOR, CORS ve yetkilendirme sınırlarını kilitle.",
    badgeClass: "border-amber-400/35 bg-amber-500/12 text-amber-200",
  },
  derinlik: {
    depth: "derinlik",
    label: "Derinlik",
    shortTag: "DERİNLİK · ÖLÇEK",
    description:
      "Yüksek trafikte ortaya çıkan N+1 sorgu fırtınaları, indexleme ve eşzamanlılık krizlerini çöz.",
    badgeClass: "border-rose-400/35 bg-rose-500/12 text-rose-200",
  },
};

export const LESSON_TRACKS: LessonTrackMeta[] = [
  {
    id: "web",
    title: "Web & Tarayıcı",
    shortTitle: "Web & Tarayıcı",
    description:
      "Tarayıcı ile sunucu arasındaki sınır, F12 DevTools röntgeni ve istemci güvenliği.",
    accentHex: "#38BDF8",
    badgeClass: "border-sky-400/35 bg-sky-500/12 text-sky-200",
  },
  {
    id: "network-api",
    title: "Ağlar, HTTP & API",
    shortTitle: "Ağ & API",
    description:
      "İstek-yanıt döngüsü, JSON paketleri, HTTP durum kodları ve async hata yönetimi.",
    accentHex: "#818CF8",
    badgeClass: "border-indigo-400/35 bg-indigo-500/12 text-indigo-200",
  },
  {
    id: "security",
    title: "Güvenlik & Yetkilendirme",
    shortTitle: "Güvenlik",
    description:
      "Gizli anahtar kasaları (.env), RLS satır bekçileri, CORS duvarı ve IDOR koruması.",
    accentHex: "#F87171",
    badgeClass: "border-rose-400/35 bg-rose-500/12 text-rose-200",
  },
  {
    id: "database",
    title: "Veritabanı & SQL",
    shortTitle: "Veritabanı",
    description:
      "Kimlik vs satır yetkisi, ilişkisel tablo mantığı ve veri izolasyonu temelleri.",
    accentHex: "#34D399",
    badgeClass: "border-emerald-400/35 bg-emerald-500/12 text-emerald-200",
  },
  {
    id: "systems",
    title: "Sistemler & Ölçekleme",
    shortTitle: "Sistemler",
    description:
      "N+1 sorgu fırtınaları, B-Tree indexleme, Race Condition ve atomik transaction kilitleri.",
    accentHex: "#2DD4BF",
    badgeClass: "border-teal-400/35 bg-teal-500/12 text-teal-200",
  },
  {
    id: "deploy-tools",
    title: "Araçlar & Canlıya Alma",
    shortTitle: "Deploy & Ops",
    description:
      "Localhost vs Production farkları, Vercel ortam değişkenleri ve güvenli yayın akışı.",
    accentHex: "#FBBF24",
    badgeClass: "border-amber-400/35 bg-amber-500/12 text-amber-200",
  },
  {
    id: "ai-eng",
    title: "AI Mühendisliği",
    shortTitle: "AI & Denetim",
    description:
      "LLM Tool güvenliği, Prompt Injection savunması ve mimari odaklı AI yönlendirme.",
    accentHex: "#C084FC",
    badgeClass: "border-purple-400/35 bg-purple-500/12 text-purple-200",
  },
];

export const LESSON_TRACK_MAP: Record<LessonTrackId, LessonTrackMeta> =
  LESSON_TRACKS.reduce(
    (acc, track) => {
      acc[track.id] = track;
      return acc;
    },
    {} as Record<LessonTrackId, LessonTrackMeta>
  );

export const LEARNING_PATHS: LearningPath[] = [
  {
    id: "zero-to-first-15",
    title: "Sıfırdan İlk 15 Dakika",
    subtitle:
      "Hiç kod bilmeyenler için tarayıcı, API, F12, .env ve veritabanı mantığını tek oturuşta kavra.",
    badge: "BAŞLANGIÇ ROTASI",
    accentClass: "border-emerald-400/40 bg-emerald-500/10 text-emerald-200",
    lessonSlugs: [
      "tarayici-vs-sunucu",
      "api-ve-json-nedir",
      "f12-devtools-rontgeni",
      "env-ve-gizli-anahtarlar",
      "veritabani-ve-yetki-temelleri",
    ],
  },
  {
    id: "launch-security-shield",
    title: "Canlıya Çıkmadan Güvenlik Zırhı",
    subtitle:
      "Ürünü gerçek kullanıcılara açmadan önce .env sızıntısı, RLS ve IDOR açıklarını kapat.",
    badge: "GÜVENLİK ROTASI",
    accentClass: "border-amber-400/40 bg-amber-500/10 text-amber-200",
    lessonSlugs: [
      "env-ve-gizli-anahtarlar",
      "git-deploy-ve-ortam-farklari",
      "supabase-rls-kapi-bekcisi",
      "cors-ve-idor-guvenlik-duvari",
    ],
  },
  {
    id: "scale-and-reliability",
    title: "Ölçek & Performans Ustalığı",
    subtitle:
      "100+ eşzamanlı kullanıcı geldiğinde sistemi ayakta tutan Cache, JOIN/Index ve atomik kilit pratikleri.",
    badge: "MİMARİ ROTASI",
    accentClass: "border-rose-400/40 bg-rose-500/10 text-rose-200",
    lessonSlugs: [
      "http-durum-kodlari-ve-hata-avciligi",
      "cache-ve-cdn-hizlandirma",
      "n-plus-one-ve-indexleme",
      "race-condition-ve-atomik-kilit",
    ],
  },
  {
    id: "ai-architect-track",
    title: "AI Çağında Kod & Agent Denetimi",
    subtitle:
      "AI'ın neden tehlikeli kod yazdığını, Prompt Injection savunmasını, SQL Injection'ı ve Git Rollback sigortasını kavra.",
    badge: "AI & GÜVENLİK",
    accentClass: "border-purple-400/40 bg-purple-500/10 text-purple-200",
    lessonSlugs: [
      "ai-nasil-kod-uretir",
      "git-branch-ve-rollback",
      "sql-injection-ve-parametreli-sorgu",
      "prompt-injection-ve-tool-guvenligi",
    ],
  },
];

export const CORE_LESSONS: LessonModule[] = [
  // =========================================================================
  // SEVİYE 0 — AKTİF DERSLER
  // =========================================================================
  {
    slug: "tarayici-vs-sunucu",
    code: "WEB-01",
    track: "web",
    depth: "kesif",
    availability: "active",
    title: "Tarayıcı vs Sunucu: İnternet Aslında Nasıl Çalışır?",
    subtitle:
      "Kullanıcının gördüğü ekran ile arka plandaki gizli mutfak arasındaki sınırı 3 dakikada kavra.",
    durationMinutes: 3,
    xpReward: 40,
    devTreeCategory: "web",
    devTreeNodeIds: ["web", "cs-networks"],
    linkedCaseSlug: "f12-api-key-leak",
    analogy: {
      headline: "Bir web uygulamasını bir restoran gibi düşün",
      subtitle:
        "Kod bilmene gerek yok. Sadece neyin müşterinin önünde (açık), neyin mutfakta (gizli) durduğunu bilmen güvenlik hatalarının %80'ini önler.",
      metaphorCards: [
        {
          id: "client",
          role: "Restoran Masası",
          techName: "Frontend / Tarayıcı (Client)",
          emojiOrTag: "HERKES GÖRÜR",
          description:
            "Kullanıcının telefonundaki veya bilgisayarındaki ekran. Menü, butonlar, renkler buradadır. Buraya koyduğun her şeyi kullanıcı F12 ile görebilir ve değiştirebilir.",
          visibility: "public",
        },
        {
          id: "server",
          role: "Mutfak & Kasa",
          techName: "Backend / Sunucu (Server)",
          emojiOrTag: "GİZLİ ALAN",
          description:
            "Senin kiraladığın uzaktaki bilgisayar (Vercel, AWS vb.). Müşteri buraya giremez. Şifreler, gerçek fiyatlar, API anahtarları ve yetki kontrolleri burada yaşar.",
          visibility: "private",
        },
        {
          id: "database",
          role: "Kilitli Kiler",
          techName: "Veritabanı (Database)",
          emojiOrTag: "KALICI KAYIT",
          description:
            "Kullanıcı hesapları, siparişler ve mesajların saklandığı düzenli dolap. Sadece mutfaktaki yetkili aşçı (Sunucu) veya kapı kilidi (RLS) izni olanlar erişebilir.",
          visibility: "private",
        },
      ],
      keyTakeaway:
        "Altın Kural: Tarayıcıdaki (Frontend) hiçbir bilgi gizli değildir ve tarayıcıdan gelen hiçbir veriye (fiyat, rol, kimlik) sunucu kontrol etmeden güvenilmez.",
    },
    visual: {
      title: "Canlı Deney: Tarayıcıdan Fiyatı ₺1 Yapmayı Dene",
      instruction:
        "Aşağıdaki anahtarla önce 'AI'ın Güvensiz Kodu'nu seçip hack dene, sonra 'Güvenli Sunucu' moduna geçip farkı gözünle gör.",
      playgroundType: "client-server-restaurant",
      ahaNote:
        "Gördün mü? Kullanıcı tarayıcıda fiyatı ₺1 yapsa bile, doğru mimaride sunucu tarayıcının gönderdiği fiyata bakmaz; sadece ürün ID'sini alıp gerçek fiyatı kilerden (veritabanından) kendisi okur.",
    },
    codeRadar: {
      title: "Kod Yazma, Kırmızı Bayrağı Tanı",
      subtitle:
        "AI sana bir ödeme veya buton kodu verdiğinde aşağıdaki 2 satıra bakman yeterli. Satırlara tıkla:",
      fileName: "app/checkout/CheckoutButton.tsx (Tarayıcıda Çalışır)",
      codeLines: [
        '"use client"; // ← Bu dosya kullanıcının tarayıcısında çalışır!',
        "",
        "async function handlePay() {",
        "  await fetch('/api/pay', {",
        "    method: 'POST',",
        "    body: JSON.stringify({",
        "      productId: 'pro-plan',",
        "      price: 450, // 🚨 TEHLİKE: Fiyat tarayıcıdan gönderiliyor!",
        "    }),",
        "  });",
        "}",
      ],
      annotations: [
        {
          id: "use-client",
          lineNumber: 1,
          label: '"use client" Etiketi',
          severity: "warning",
          explanation:
            "Bu satırı gördüğün her dosya kullanıcının bilgisayarına iner. Buraya gizli şifre, API key veya güvenlik kuralı koyamazsın.",
        },
        {
          id: "product-id",
          lineNumber: 7,
          label: "Sadece productId Göndermek",
          severity: "safe",
          explanation:
            "Tarayıcı sunucuya sadece 'hangi ürünü istiyorum' (productId) bilgisini söylemelidir. Gerçek fiyatı sunucu veritabanından çekmelidir.",
        },
        {
          id: "price-client",
          lineNumber: 8,
          label: "Fiyatı Tarayıcıdan Göndermek",
          severity: "danger",
          explanation:
            "Kötü niyetli biri F12 Network sekmesinden bu isteği kopyalayıp price: 1 yazarak tekrar gönderebilir. Sunucu buna inanırsa ürün ₺1'e satılır.",
        },
      ],
      aiPromptTip:
        'AI\'a şu talimatı ver: "Ödeme endpoint\'inde fiyatı client body\'den alma. Client sadece productId göndersin, sunucu gerçek fiyatı veritabanından okuyup Stripe/ödeme tutarını server-side hesaplasın."',
    },
    reflexCheck: {
      prompt:
        "AI senin için bir 'Admin Paneli' yaptı ama sadece giriş yapan kullanıcının tarayıcısında `if (isAdmin)` diyerek butonu gizledi. Bir kullanıcı F12 açıp gizli URL'ye giderse ne olur?",
      options: [
        {
          id: "opt-safe",
          label: "Buton gizli olduğu için kimse admin işlemlerini yapamaz, güvenlidir.",
          isCorrect: false,
          feedback:
            "Yanlış! Arayüzde bir butonu gizlemek sadece restoran menüsünden bir yemeği silmek gibidir; mutfak (sunucu) kontrol etmezse isteyen sipariş verebilir.",
        },
        {
          id: "opt-server",
          label:
            "Sunucu (Backend) tarafında yetki kontrolü yoksa, kullanıcı doğrudan API'ye istek atıp admin işlemlerini yapabilir.",
          isCorrect: true,
          feedback:
            "Tam isabet! Güvenlik asla sadece tarayıcıda (Frontend) yapılmaz; her hassas işlem mutlaka Sunucu / Veritabanı katmanında doğrulanmalıdır.",
        },
        {
          id: "opt-css",
          label: "CSS ile `display: none` eklersek sorun tamamen çözülür.",
          isCorrect: false,
          feedback:
            "CSS sadece görsel gizleme yapar. Kullanıcı F12 Elements sekmesinden o kuralı 2 saniyede silebilir.",
        },
      ],
    },
  },
  {
    slug: "api-ve-json-nedir",
    code: "API-01",
    track: "network-api",
    depth: "kesif",
    availability: "active",
    title: "API ve JSON: İki Sistemin Konuşma Dili",
    subtitle:
      "GET, POST, 200, 401, 404 gibi korkutucu kısaltmaların aslında ne kadar basit olduğunu görerek öğren.",
    durationMinutes: 3,
    xpReward: 40,
    devTreeCategory: "cs",
    devTreeNodeIds: ["cs-networks", "web-devtools"],
    linkedCaseSlug: "infinite-loading-cors",
    analogy: {
      headline: "API = Garson, JSON = Sipariş Fişi, HTTP Kodu = Mutfağın Cevabı",
      subtitle:
        "Tarayıcı ile sunucu birbirine düz Türkçe cümleler değil, standart etiketli paketler gönderir. Bu dili okumak F12'yi çözmenin yarısıdır.",
      metaphorCards: [
        {
          id: "api",
          role: "Garson (Aracı)",
          techName: "API Endpoint (/api/orders)",
          emojiOrTag: "KAPI ADRESİ",
          description:
            "Tarayıcının sunucuya ulaşmak için çaldığı kapı adresi. GET = 'Bana getir', POST = 'Yeni kayıt oluştur', DELETE = 'Sil' demektir.",
          visibility: "public",
        },
        {
          id: "json",
          role: "Sipariş Fişi",
          techName: "JSON Paketi",
          emojiOrTag: "VERİ FORMATI",
          description:
            'Süslü parantez içinde etiket-değer çiftleri: { "urun": "Kahve", "adet": 2 }. Hem insanlar hem bilgisayarlar kolayca okuyabilir.',
          visibility: "public",
        },
        {
          id: "status",
          role: "Mutfağın Tek Sayılık Cevabı",
          techName: "HTTP Durum Kodu",
          emojiOrTag: "200 / 401 / 404 / 500",
          description:
            "2xx = Başarılı, 401/403 = Yetkin Yok, 404 = Böyle bir kapı/veri yok, 500 = Mutfakta yangın çıktı (Sunucu hatası).",
          visibility: "private",
        },
      ],
      keyTakeaway:
        "Bir buton çalışmadığında panikleme: F12 → Network sekmesinde dönen 3 haneli sayı (401, 404, 500) sana sorunun kimde olduğunu 3 saniyede söyler.",
    },
    visual: {
      title: "Canlı API Simülatörü: İstek Gönder & Durum Kodunu Gör",
      instruction:
        "Farklı API kapılarını seç, 'Kimlik Kartı (Token)' anahtarını açıp kapat ve sunucunun nasıl cevap verdiğini test et.",
      playgroundType: "api-json-postman",
      ahaNote:
        "401 (Kimliğin yok) ile 404 (Adres yanlış) arasındaki farkı bilmek, AI'a 'çalışmıyor düzelt' demek yerine 'POST /api/orders isteği 401 dönüyor, auth header eksik' diyebilmeni sağlar.",
    },
    codeRadar: {
      title: "AI'ın Yazdığı API Çağrısında Neye Bakmalısın?",
      subtitle:
        "Aşağıdaki 7 satırda en sık yapılan 2 vibecoding hatasını incele:",
      fileName: "components/OrderButton.tsx",
      codeLines: [
        "async function createOrder() {",
        "  const res = await fetch('/api/ordres', { // 🚨 Yazım hatası -> 404!",
        "    method: 'POST',",
        "    headers: { 'Content-Type': 'application/json' },",
        "    body: JSON.stringify({ itemId: 'coffee-1' }),",
        "  });",
        "  // ⚠️ res.ok kontrolü yok! Hata dönse bile ekran donabilir.",
        "  return await res.json();",
        "}",
      ],
      annotations: [
        {
          id: "typo-url",
          lineNumber: 2,
          label: "Yanlış URL → 404 Not Found",
          severity: "danger",
          explanation:
            "/api/orders yerine /api/ordres yazıldığında sunucu bu kapıyı bulamaz ve 404 döner. F12 Network sekmesinde kırmızı satır olarak anında görünür.",
        },
        {
          id: "post-json",
          lineNumber: 3,
          label: "POST + JSON Gövde",
          severity: "safe",
          explanation:
            "Yeni veri gönderirken POST kullanılır ve gönderilen verinin JSON olduğu Content-Type başlığıyla bildirilir.",
        },
        {
          id: "no-res-ok",
          lineNumber: 7,
          label: "Hata Kontrolü Eksik (res.ok)",
          severity: "warning",
          explanation:
            "Sunucu 401 veya 500 döndüğünde fetch hata fırlatmaz; res.ok false olur. Bunu kontrol etmezsen arayüz sonsuza kadar 'Yükleniyor...' ekranında kalabilir.",
        },
      ],
      aiPromptTip:
        'AI\'a şu talimatı ver: "Tüm fetch çağrılarını try/catch/finally içine al, `if (!res.ok)` kontrolü yap ve HTTP hata mesajını kullanıcıya temiz bir uyarı olarak göster."',
    },
    reflexCheck: {
      prompt:
        "Uygulamanda 'Kaydet' butonuna bastın, ekran takılı kaldı. F12 → Network sekmesini açtığında `/api/profile` isteğinin yanında kırmızı **401** yazıyor. Sorun nedir?",
      options: [
        {
          id: "opt-404",
          label: "URL adresi yanlış yazılmış, böyle bir sayfa yok.",
          isCorrect: false,
          feedback: "Adres bulunamadığında 404 döner, 401 değil.",
        },
        {
          id: "opt-401",
          label:
            "Sunucu seni tanımıyor; oturum çerezi veya Authorization token eksik/süresi dolmuş.",
          isCorrect: true,
          feedback:
            "Doğru! 401 Unauthorized = 'Kimlik kartını göstermeden içeri giremezsin.' AI'a doğrudan auth token / cookie kontrolü yaptırabilirsin.",
        },
        {
          id: "opt-500",
          label: "Veritabanı çökmüş ve sunucu yanmış.",
          isCorrect: false,
          feedback: "Sunucu içi çökme hataları 500 (Internal Server Error) koduyla döner.",
        },
      ],
    },
  },

  // =========================================================================
  // SEVİYE 0 — AKTİF DERSLER (DEVAM: L0-03, L0-04, L0-05)
  // =========================================================================
  {
    slug: "f12-devtools-rontgeni",
    code: "WEB-02",
    track: "web",
    depth: "kesif",
    availability: "active",
    title: "F12 DevTools: Bir Uygulamanın Röntgenini Çekmek",
    subtitle:
      "Console, Network ve Sources sekmelerini 3 dakikada okuyup AI'a nokta atışı hata raporu vermeyi öğren.",
    durationMinutes: 3,
    xpReward: 40,
    devTreeCategory: "web",
    devTreeNodeIds: ["web-devtools"],
    linkedCaseSlug: "broken-button-404",
    analogy: {
      headline: "F12, web uygulamasının kaputunu açıp motoru görmektir",
      subtitle:
        "Bir buton çalışmadığında 'bozuldu' demek yerine kaputu açıp hangi 3 göstergenin yandığına bakarsın.",
      metaphorCards: [
        {
          id: "network",
          role: "Trafik Kamerası",
          techName: "Network Sekmesi",
          emojiOrTag: "EN ÖNEMLİ SEKME",
          description:
            "Tarayıcı ile sunucu arasındaki tüm paketleri gösterir. Kırmızı 401/404/500 satırları hatanın tam adresini verir.",
          visibility: "public",
        },
        {
          id: "console",
          role: "Arıza Gösterge Paneli",
          techName: "Console Sekmesi",
          emojiOrTag: "KIRMIZI HATALAR",
          description:
            "Kodun çalışırken fırlattığı hata mesajları buraya düşer. Ekranda hiçbir şey olmasa bile gerçek sebep burada yazar.",
          visibility: "public",
        },
        {
          id: "sources",
          role: "Röntgen Cihazı",
          techName: "Sources Sekmesi",
          emojiOrTag: "İNEN KODLAR",
          description:
            "Tarayıcına indirilen tüm JavaScript dosyalarını gösterir. Gizli bir anahtar yanlışlıkla Frontend'e sızdıysa buradan okunur.",
          visibility: "public",
        },
      ],
      keyTakeaway:
        "AI'a 'buton çalışmıyor' yazarsan 5 tur boşa tahmin yürütür. F12 → Network'teki 404 veya Console'daki tek satır hatayı yapıştırırsan 10 saniyede çözer.",
    },
    visual: {
      title: "Canlı Röntgen: Çalışmayan Butonun Sırrını 3 Sekmede Bul",
      instruction:
        "Önce 'Profili Kaydet' butonuna bas, ardından Network, Console ve Sources sekmelerini tek tek incele.",
      playgroundType: "f12-xray",
      ahaNote:
        "Ekranda tek bir uyarı bile çıkmadığı halde F12 bize 3 kritik gerçeği anında gösterdi: yanlış URL (/api/profle), sessiz JSON hatası ve sızan anahtar!",
    },
    codeRadar: {
      title: "F12 Hatasını Okuduktan Sonra Kodda Nereye Bakarsın?",
      subtitle:
        "Network sekmesinde `POST /api/profle → 404` gördüğünde kodda arayacağın tek satır budur:",
      fileName: "components/ProfileForm.tsx",
      codeLines: [
        "async function saveProfile(name: string) {",
        "  const res = await fetch('/api/profle', { // 🚨 Network 404 kaynağı!",
        "    method: 'POST',",
        "    body: JSON.stringify({ name }),",
        "  });",
        "  if (!res.ok) {",
        "    throw new Error('Kaydetme başarısız: ' + res.status);",
        "  }",
        "}",
      ],
      annotations: [
        {
          id: "wrong-route",
          lineNumber: 2,
          label: "Network 404 Kaynağı",
          severity: "danger",
          explanation:
            "Sunucudaki dosya adı `/api/profile` iken burada `/api/profle` yazılmış. F12 Network sekmesi bu harf hatasını saniyede yakalar.",
        },
        {
          id: "res-ok-guard",
          lineNumber: 6,
          label: "Temiz Hata Yakalama",
          severity: "safe",
          explanation:
            "`if (!res.ok)` kontrolü sayesinde hata sessizce yutulmaz; kullanıcıya ve geliştiriciye net bir durum kodu gösterilir.",
        },
      ],
      aiPromptTip:
        'AI\'a şu şekilde rapor ver: "Profili Kaydet butonuna basınca F12 Network\'te POST /api/profle 404 Not Found dönüyor. Endpoint yolunu /api/profile olarak düzelt ve hata durumunda ekranda toast göster."',
    },
    reflexCheck: {
      prompt:
        "Siteni açtın, 'Gönder' butonuna bastın ama ekranda hiçbir şey olmuyor. İlk bakacağın yer neresi olmalı?",
      options: [
        {
          id: "opt-refresh",
          label: "Sayfayı 5 kez yenileyip AI'a 'bozuk, tekrar yaz' demek.",
          isCorrect: false,
          feedback:
            "Kanıt vermeden AI'a 'tekrar yaz' demek çoğu zaman çalışan başka yerleri de bozar.",
        },
        {
          id: "opt-f12",
          label:
            "F12 DevTools → Network ve Console sekmelerini açıp kırmızı istek/hata satırını okumak.",
          isCorrect: true,
          feedback:
            "Harika! F12 sana sorunun tarayıcıda mı, yanlış URL'de mi yoksa sunucuda mı olduğunu 3 saniyede gösterir.",
        },
        {
          id: "opt-css",
          label: "Butonun rengini değiştirip tekrar denemek.",
          isCorrect: false,
          feedback: "Görsel değişiklikler arka plandaki ağ veya JS hatasını çözmez.",
        },
      ],
    },
  },
  {
    slug: "env-ve-gizli-anahtarlar",
    code: "SEC-01",
    track: "security",
    depth: "kesif",
    availability: "active",
    title: ".env ve Gizli Anahtarlar: Neyi Gösterip Neyi Saklamalı?",
    subtitle:
      "NEXT_PUBLIC_ öneki neden tehlikelidir? API anahtarın çalınırsa faturan neden bir gecede patlar?",
    durationMinutes: 3,
    xpReward: 45,
    devTreeCategory: "security",
    devTreeNodeIds: ["sec-env-keys"],
    linkedCaseSlug: "f12-api-key-leak",
    analogy: {
      headline: ".env Dosyası = Şifre Kasan, NEXT_PUBLIC_ = Kasanın Kapağını Açık Bırakmak",
      subtitle:
        "Her uygulama dış servislerle (OpenAI, Stripe, Supabase) konuşmak için özel anahtarlar kullanır. Bunları kodun içine yazmak yerine `.env` kasasında tutarız.",
      metaphorCards: [
        {
          id: "env-file",
          role: "Özel Anahtar Kasası",
          techName: ".env.local (GitHub'a Atılmaz)",
          emojiOrTag: "GİZLİ DOSYA",
          description:
            "Sadece senin bilgisayarında veya Vercel'in gizli panelinde durur. `.gitignore` sayesinde GitHub'a asla yüklenmez.",
          visibility: "private",
        },
        {
          id: "server-env",
          role: "Mutfak Anahtarı",
          techName: "OPENAI_API_KEY",
          emojiOrTag: "SADECE SUNUCU",
          description:
            "Başında `NEXT_PUBLIC_` olmayan değişkenleri sadece sunucu (API Route) okuyabilir. Tarayıcıya asla inmez.",
          visibility: "private",
        },
        {
          id: "public-env",
          role: "Vitrin Etiketi",
          techName: "NEXT_PUBLIC_...",
          emojiOrTag: "HERKES GÖRÜR",
          description:
            "Başına `NEXT_PUBLIC_` yazdığın her şey tarayıcıya indirilen JS kodunun içine yapıştırılır. Asla gizli şifre koyma!",
          visibility: "public",
        },
      ],
      keyTakeaway:
        "Bir değişkenin başında `NEXT_PUBLIC_` varsa onu dünyanın her yerindeki herkes F12 ile okuyabilir. Sadece gerçekten herkese açık ayarları (site adı, public URL) bu önekle yaz.",
    },
    visual: {
      title: "Canlı Kasa Deneyi: Hangi Anahtar Tarayıcıya Sızıyor?",
      instruction:
        "Aşağıdaki .env.local satırlarında `NEXT_PUBLIC_` önekini açıp kapatarak tüm gizli anahtarları güvenli kasaya al.",
      playgroundType: "env-vault",
      ahaNote:
        "Bir AI aracı sana 'hata alıyorsan başına NEXT_PUBLIC_ ekle' dediğinde dur! O kısayol, gizli API anahtarını doğrudan kullanıcının tarayıcısına fırlatır.",
    },
    codeRadar: {
      title: "AI'ın Ürettiği Kodda Anahtar Sızıntısını 2 Saniyede Yakala",
      subtitle:
        "Bir Client bileşeninde (`'use client'`) aşağıdaki satırı görürsen alarm çalmalı:",
      fileName: "components/AiChatBox.tsx",
      codeLines: [
        '"use client";',
        "",
        "const apiKey = process.env.NEXT_PUBLIC_OPENAI_KEY; // 🚨 SIZINTI!",
        "",
        "async function askAi(prompt: string) {",
        "  // Doğrusu: Kendi sunucuna (/api/chat) istek at!",
        "  return fetch('https://api.openai.com/v1/responses', {",
        "    headers: { Authorization: `Bearer ${apiKey}` },",
        "  });",
        "}",
      ],
      annotations: [
        {
          id: "next-public-secret",
          lineNumber: 3,
          label: "NEXT_PUBLIC_ Gizli Anahtar",
          severity: "danger",
          explanation:
            "OPENAI, STRIPE_SECRET veya SERVICE_ROLE anahtarları asla NEXT_PUBLIC_ ile başlayamaz. Saniyeler içinde botlar tarafından çalınır.",
        },
        {
          id: "direct-third-party",
          lineNumber: 7,
          label: "Tarayıcıdan Doğrudan 3. Parti API Çağrısı",
          severity: "warning",
          explanation:
            "Ücretli/gizli API çağrıları tarayıcıdan değil, kendi `/api/...` Server Route'un üzerinden yapılmalıdır.",
        },
      ],
      aiPromptTip:
        'AI\'a şu talimatı ver: "NEXT_PUBLIC_OPENAI_KEY kullanımını kaldır. İsteği Next.js App Router altında `/api/chat/route.ts` server endpoint\'ine taşı ve anahtarı sadece sunucuda `process.env.OPENAI_API_KEY` olarak oku."',
    },
    reflexCheck: {
      prompt:
        "Yapay zeka kodunda `process.env.OPENAI_API_KEY` tarayıcıda `undefined` döndüğü için sana 'başına `NEXT_PUBLIC_` ekle düzelir' dedi. Ne yapmalısın?",
      options: [
        {
          id: "opt-accept",
          label: "Hemen `NEXT_PUBLIC_OPENAI_API_KEY` yaparım, çalışıyorsa tamamdır.",
          isCorrect: false,
          feedback:
            "Tehlikeli tuzak! Kod çalışır ama gizli OpenAI anahtarın siteye giren herkesin tarayıcısına iner ve faturan patlar.",
        },
        {
          id: "opt-server-route",
          label:
            "Reddederim; çağrıyı bir sunucu rotasına (`/api/...`) taşır, anahtarı `NEXT_PUBLIC_` olmadan sadece sunucuda okurum.",
          isCorrect: true,
          feedback:
            "Mükemmel mimar refleksi! Gizli anahtarlar asla tarayıcıya inmemelidir.",
        },
        {
          id: "opt-hardcode",
          label: "`.env` kullanmak yerine anahtarı direkt kodun içine yazarım.",
          isCorrect: false,
          feedback:
            "Bu daha da tehlikelidir; hem tarayıcıya hem GitHub'a doğrudan sızar.",
        },
      ],
    },
  },
  {
    slug: "veritabani-ve-yetki-temelleri",
    code: "DB-01",
    track: "database",
    depth: "kesif",
    availability: "active",
    title: "Veritabanı & Yetki: Kimlik Kartı ile Kapı Kilidi Farkı",
    subtitle:
      "Giriş yapmış olmak (Auth) ile başkasının verisini görebilmek (Authorization) arasındaki kritik fark.",
    durationMinutes: 4,
    xpReward: 50,
    devTreeCategory: "development",
    devTreeNodeIds: ["db-relational", "sec-auth"],
    linkedCaseSlug: "rls-open-database",
    analogy: {
      headline: "Giriş Yapmak (Auth) = Otele Girmek, Yetki (RLS) = Sadece Kendi Odanı Açmak",
      subtitle:
        "Vibecoding projelerindeki en büyük veri sızıntısı, otele giren herkesin diğer müşterilerin odasını da açabilmesidir.",
      metaphorCards: [
        {
          id: "auth",
          role: "Otel Resepsiyonu",
          techName: "Authentication (Kimlik)",
          emojiOrTag: "SEN KİMSİN?",
          description:
            "E-posta ve şifreni kontrol edip sana bir giriş kartı verir. Sadece 'Sen Ahmet'sin' bilgisini doğrular.",
          visibility: "public",
        },
        {
          id: "authz",
          role: "Oda Kapısı Kilidi",
          techName: "Authorization / RLS (Yetki)",
          emojiOrTag: "NEYE İZNİN VAR?",
          description:
            "Oda 101'in kapısına geldiğinde kartındaki kimliğin gerçekten o odanın sahibi olup olmadığını kontrol eder.",
          visibility: "private",
        },
        {
          id: "rls-rule",
          role: "Altın Kural",
          techName: "auth.uid() = user_id",
          emojiOrTag: "SATIR FİLTRESİ",
          description:
            "Veritabanındaki her satırda 'sahibi kim?' (`user_id`) yazar. RLS kuralı sadece senin kimliğinle eşleşen satırları gösterir.",
          visibility: "private",
        },
      ],
      keyTakeaway:
        "Kullanıcının giriş yapmış olması (Auth), veritabanındaki tüm kayıtları okuyabileceği anlamına gelmez. Her sorguda sahiplik kontrolü (RLS veya Sunucu `WHERE user_id = ...`) şarttır.",
    },
    visual: {
      title: "Canlı Deney: Ahmet Giriş Yaptı, Zeynep'in Notunu Okuyabilir mi?",
      instruction:
        "Önce RLS kapalıyken Zeynep'in özel notunu iste, sızıntıyı gör; sonra RLS satır kilidini açıp tekrar dene.",
      playgroundType: "auth-vs-rls",
      ahaNote:
        "RLS açık olduğunda, Frontend'de bir hata yapılsa bile veritabanının kendisi başkasının satırını asla dışarı vermez!",
    },
    codeRadar: {
      title: "Veritabanı Tablosunda & Politikasında Neye Bakmalısın?",
      subtitle:
        "Supabase / PostgreSQL tarafında AI'ın oluşturduğu SQL dosyasındaki 2 kritik satır:",
      fileName: "supabase/migrations/001_notes.sql",
      codeLines: [
        "CREATE TABLE notes (id uuid, user_id uuid, content text);",
        "",
        "-- 🔒 1. Önce kapı kilidini (RLS) aktifleştir:",
        "ALTER TABLE notes ENABLE ROW LEVEL SECURITY;",
        "",
        "-- 🛡️ 2. Sadece satırın sahibine izin ver:",
        'CREATE POLICY "only_owner" ON notes',
        "  FOR ALL USING (auth.uid() = user_id);",
      ],
      annotations: [
        {
          id: "enable-rls",
          lineNumber: 4,
          label: "ENABLE ROW LEVEL SECURITY",
          severity: "safe",
          explanation:
            "Bu satır yoksa tablo anon/authenticated anahtarla tamamen açıktır. AI yeni tablo oluşturduğunda bu satırı sıkça unutur!",
        },
        {
          id: "rls-policy",
          lineNumber: 8,
          label: "auth.uid() = user_id Kuralı",
          severity: "safe",
          explanation:
            "İsteği atan kullanıcının kimliği (auth.uid()) yalnızca satırın sahibine (user_id) eşitse veriyi döndürür.",
        },
      ],
      aiPromptTip:
        'AI\'a şu talimatı ver: "Oluşturduğun her yeni Supabase tablosunda `ENABLE ROW LEVEL SECURITY` aç ve `auth.uid() = user_id` kontrolü yapan SELECT/INSERT/UPDATE/DELETE policy\'lerini migration dosyasına ekle."',
    },
    reflexCheck: {
      prompt:
        "Uygulamanda sadece giriş yapmış kullanıcılar `/notes` sayfasına girebiliyor. Ama Ahmet, URL'yi değiştirip Zeynep'in notunu okuyabiliyor. Neden?",
      options: [
        {
          id: "opt-password",
          label: "Zeynep'in şifresi çok kolay tahmin edilmiş.",
          isCorrect: false,
          feedback:
            "Ahmet kendi hesabıyla giriş yaptı; Zeynep'in şifresini bilmiyor bile.",
        },
        {
          id: "opt-rls",
          label:
            "Kimlik doğrulama (Auth) var ama satır bazlı yetki/sahiplik kontrolü (RLS / Ownership) eksik.",
          isCorrect: true,
          feedback:
            "Tam isabet! Giriş yapmış olmak başka birinin satırına erişme hakkı vermez. RLS veya sunucu sahiplik kontrolü şarttır.",
        },
        {
          id: "opt-darkmode",
          label: "Frontend teması yanlış yüklenmiş.",
          isCorrect: false,
          feedback: "Bu tamamen backend/veritabanı yetkilendirme sorunudur.",
        },
      ],
    },
  },

  // =========================================================================
  // SEVİYE 1 — TEMEL SİSTEM DENETÇİSİ (AKTİF)
  // =========================================================================
  {
    slug: "http-durum-kodlari-ve-hata-avciligi",
    code: "API-02",
    track: "network-api",
    depth: "temel",
    availability: "active",
    title: "HTTP Durum Kodları ve Async Hata Avcılığı",
    subtitle:
      "Sonsuz dönen loading ikonlarını, kopan istekleri ve sessiz yutulan hataları yakalama rehberi.",
    durationMinutes: 4,
    xpReward: 60,
    devTreeCategory: "cs",
    devTreeNodeIds: ["cs-networks", "web-devtools"],
    linkedCaseSlug: "infinite-loading-cors",
    analogy: {
      headline: "try / catch / finally = Emniyet Kemeri + Hava Yastığı + Kapı Açıcı",
      subtitle:
        "Ağ istekleri her zaman başarılı dönmez. İnternet kopabilir, sunucu 500 verebilir. Kodun buna hazırlıklı değilse ekran donar.",
      metaphorCards: [
        {
          id: "try",
          role: "Normal Sürüş",
          techName: "try { ... }",
          emojiOrTag: "MUTLU YOL",
          description: "API isteğinin normalde çalıştığı blok. Her şey yolundaysa burası biter.",
          visibility: "public",
        },
        {
          id: "catch",
          role: "Hava Yastığı",
          techName: "catch (err) { ... }",
          emojiOrTag: "HATA YAKALAYICI",
          description: "İstek patladığında uygulamanın çökmesini engeller ve kullanıcıya anlamlı bir hata mesajı gösterir.",
          visibility: "public",
        },
        {
          id: "finally",
          role: "Her Koşulda Kapanan Kilit",
          techName: "finally { setLoading(false) }",
          emojiOrTag: "GARANTİ ÇALIŞIR",
          description: "İstek başarılı da olsa, 500 de dönse mutlaka çalışır. Sonsuz loading ikonu belasını kökten bitirir.",
          visibility: "private",
        },
      ],
      keyTakeaway:
        "Bir ekranda 'Yükleniyor...' ikonu sonsuza kadar dönüyorsa %95 ihtimalle `setLoading(false)` satırı `finally` bloğunda değildir.",
    },
    visual: {
      title: "Canlı Deney: Sonsuz Dönen Loading İkonunu Yakala",
      instruction:
        "Önce 'try/finally YOK' modunda 500 hatasını tetikle, ardından 'try/catch/finally VAR' moduna geçip farkı gör.",
      playgroundType: "async-loading-trap",
      ahaNote:
        "Kullanıcı hatayı görmezden gelen bir sitede asla beklemez; temiz bir hata mesajı + 'Tekrar Dene' butonu güven kazandırır.",
    },
    codeRadar: {
      title: "AI'ın Yazdığı Async Fonksiyonda Neye Bakmalısın?",
      subtitle: "Loading state kullanan her fonksiyonda `finally` bloğunu ara:",
      fileName: "components/DataLoader.tsx",
      codeLines: [
        "setLoading(true);",
        "try {",
        "  const res = await fetch('/api/dashboard');",
        "  if (!res.ok) throw new Error('Sunucu hatası: ' + res.status);",
        "  setData(await res.json());",
        "} catch (err) {",
        "  setError('Veri yüklenemedi, lütfen tekrar deneyin.');",
        "} finally {",
        "  setLoading(false); // ✅ Hata olsa bile loading durur!",
        "}",
      ],
      annotations: [
        {
          id: "res-ok-check",
          lineNumber: 4,
          label: "res.ok Kontrolü",
          severity: "safe",
          explanation:
            "fetch() 404 veya 500 aldığında otomatik hata fırlatmaz; res.ok kontrolüyle hatayı catch bloğuna kendin yönlendirmelisin.",
        },
        {
          id: "finally-block",
          lineNumber: 9,
          label: "finally { setLoading(false) }",
          severity: "safe",
          explanation:
            "Hata fırlasa da başarılı dönse de loading göstergesini garanti olarak kapatır.",
        },
      ],
      aiPromptTip:
        'AI\'a şu talimatı ver: "Tüm async fetch işlemlerini try/catch/finally içine al, !res.ok kontrolü yap ve setLoading(false) çağrısını mutlaka finally bloğuna koy."',
    },
    reflexCheck: {
      prompt:
        "Bir API 500 Internal Server Error döndüğünde `setLoading(false)` satırının mutlaka çalışması için onu nereye koymalısın?",
      options: [
        {
          id: "opt-try-end",
          label: "Sadece try bloğunun en sonuna",
          isCorrect: false,
          feedback: "Yukarıda hata fırlatılırsa try bloğunun sonuna hiç ulaşılmaz ve loading takılı kalır.",
        },
        {
          id: "opt-finally",
          label: "finally { setLoading(false) } bloğunun içine",
          isCorrect: true,
          feedback: "Doğru! finally bloğu hem başarı hem hata durumunda garanti olarak çalışır.",
        },
        {
          id: "opt-none",
          label: "Hiç koymaya gerek yok, tarayıcı otomatik kapatır",
          isCorrect: false,
          feedback: "React state'ini tarayıcı otomatik değiştirmez; sen kapatmazsan sonsuza kadar döner.",
        },
      ],
    },
  },
  {
    slug: "git-deploy-ve-ortam-farklari",
    code: "OPS-01",
    track: "deploy-tools",
    depth: "temel",
    availability: "active",
    title: '"Bende Çalışıyor": Localhost, Vercel ve Ortam Değişkenleri',
    subtitle:
      "Bilgisayarında çalışan kod canlıya çıkınca neden patlar? Build, Runtime ve Env ayrımı.",
    durationMinutes: 4,
    xpReward: 60,
    devTreeCategory: "tools",
    devTreeNodeIds: ["tools"],
    linkedCaseSlug: "localhost-in-production",
    analogy: {
      headline: "Localhost = Evindeki Mutfak, Vercel = Canlı Restoran Şubesi",
      subtitle:
        "Evindeki baharatlık (`.env.local`) güvenlik gereği GitHub'a gönderilmez. Canlı şubeye (Vercel) baharatları ayrıca koymazsan yemekler patlar!",
      metaphorCards: [
        {
          id: "local-env",
          role: "Evdeki Kasa",
          techName: ".env.local",
          emojiOrTag: "SADECE SENDE",
          description: ".gitignore sayesinde GitHub'a asla gitmez. Sadece senin bilgisayarında çalışır.",
          visibility: "private",
        },
        {
          id: "vercel-env",
          role: "Canlı Sunucu Kasası",
          techName: "Vercel Environment Variables",
          emojiOrTag: "CANLI PANEL",
          description: "Deploy ettikten sonra gizli anahtarları Vercel Dashboard → Settings → Environment Variables'a ayrıca eklemelisin.",
          visibility: "private",
        },
        {
          id: "relative-url",
          role: "Ortam-Bağımsız Adres",
          techName: "fetch('/api/...')",
          emojiOrTag: "HER YERDE ÇALIŞIR",
          description: "Kodda `http://localhost:3000` yazmak yerine `/api/...` yazarsan hem evde hem canlıda sorunsuz çalışır.",
          visibility: "public",
        },
      ],
      keyTakeaway:
        "Canlıya çıkınca 500 hatası alıyorsan ilk 2 kontrol: (1) Vercel'e `.env` değişkenlerini ekledin mi? (2) Kodda sabit `localhost` kaldı mı?",
    },
    visual: {
      title: "Canlı Deney: Localhost Çalışıyor Ama Vercel Neden 500 Veriyor?",
      instruction:
        "Vercel paneline eksik `DATABASE_URL` değişkenini ekleyip canlı sunucunun nasıl ayağa kalktığını gör.",
      playgroundType: "env-deploy-bridge",
      ahaNote:
        "`.env.local` dosyasının GitHub'a gitmemesi bir hata değil, güvenlik özelliğidir — sadece canlı panele de eklemeyi unutmamalısın!",
    },
    codeRadar: {
      title: "Deploy Öncesi 10 Saniyelik Kontrol Listesi",
      subtitle: "Canlıda patlamamak için kodda bu 2 deseni ara:",
      fileName: "src/lib/db.ts",
      codeLines: [
        "const dbUrl = process.env.DATABASE_URL;",
        "if (!dbUrl) {",
        '  throw new Error("DATABASE_URL ortam değişkeni eksik!");',
        "}",
        "// ❌ YANLIŞ: fetch('http://localhost:3000/api/users')",
        "// ✅ DOĞRU:  fetch('/api/users')",
      ],
      annotations: [
        {
          id: "env-guard",
          lineNumber: 2,
          label: "Açık Env Kontrolü",
          severity: "safe",
          explanation:
            "Eksik env değişkenini net bir hata mesajıyla yakalamak, Vercel Logs içinde sorunu 5 saniyede bulmanı sağlar.",
        },
        {
          id: "no-localhost",
          lineNumber: 5,
          label: "Sabit localhost Yasağı",
          severity: "danger",
          explanation:
            "Canlı sitede `localhost:3000` yazarsan her ziyaretçi kendi bilgisayarına bağlanmaya çalışır ve hata alır.",
        },
      ],
      aiPromptTip:
        'AI\'a şu talimatı ver: "Projede kullanılan tüm process.env değişkenlerini `.env.example` dosyasında listele ve sabit localhost URL\'lerini göreli `/api/...` yollarına çevir."',
    },
    reflexCheck: {
      prompt:
        "Uygulaman kendi bilgisayarında sorunsuz çalışıyor ama Vercel'e yükleyince tüm API'ler 500 dönüyor. En olası sebep nedir?",
      options: [
        {
          id: "opt-vercel-env",
          label: ".env.local dosyan GitHub'a gitmediği için Vercel panelinde ortam değişkenleri eksik.",
          isCorrect: true,
          feedback:
            "Tam isabet! .env.local git'e atılmaz; Vercel Settings → Environment Variables bölümüne eklemen gerekir.",
        },
        {
          id: "opt-push-env",
          label: ".env.local dosyasını .gitignore'dan çıkarıp GitHub'a herkese açık yüklemeliyim.",
          isCorrect: false,
          feedback:
            "ASLA! .env.local dosyasını GitHub'a yüklersen tüm şifrelerin saniyeler içinde çalınır.",
        },
        {
          id: "opt-browser",
          label: "Chrome yerine Safari kullanmalıyım.",
          isCorrect: false,
          feedback: "500 hatası sunucu kaynaklıdır, tarayıcıyla ilgisi yoktur.",
        },
      ],
    },
  },

  // =========================================================================
  // SEVİYE 2 — GÜVENLİK & MİMARİ UZMANI (AKTİF)
  // =========================================================================
  {
    slug: "supabase-rls-kapi-bekcisi",
    code: "SEC-02",
    track: "security",
    depth: "uygulama",
    availability: "active",
    title: "Row Level Security (RLS): Veritabanının Görünmez Bekçisi",
    subtitle:
      "Tablo bazlı erişim yerine satır bazlı `auth.uid() = user_id` filtresinin nasıl çalıştığını görselleştir.",
    durationMinutes: 5,
    xpReward: 80,
    devTreeCategory: "security",
    devTreeNodeIds: ["sec-rls", "db-relational"],
    linkedCaseSlug: "rls-open-database",
    analogy: {
      headline: "USING (true) = Kapıya Kilit Takıp Anahtarı Üstünde Bırakmak",
      subtitle:
        "AI araçları 'hata vermesin' diye RLS'yi açsa bile sıkça `USING (true)` yazar. Bu kural herkese tüm satırları açar!",
      metaphorCards: [
        {
          id: "rls-off",
          role: "Kilitsiz Depo",
          techName: "RLS Disabled",
          emojiOrTag: "HERKES OKUR",
          description: "Anon anahtarı olan herkes tablodaki tüm kullanıcı verilerini tek sorguda indirebilir.",
          visibility: "public",
        },
        {
          id: "using-true",
          role: "Sahte Kilit (AI Tuzağı)",
          techName: "USING (true)",
          emojiOrTag: "YİNE HERKES OKUR",
          description: "RLS 'açık' görünür ama kural her zaman true döndüğü için hiçbir satırı filtrelemez!",
          visibility: "public",
        },
        {
          id: "owner-policy",
          role: "Gerçek Satır Bekçisi",
          techName: "USING (auth.uid() = user_id)",
          emojiOrTag: "GÜVENLİ",
          description: "PostgreSQL her satırı döndürmeden önce isteği yapan kullanıcı ile satır sahibini karşılaştırır.",
          visibility: "private",
        },
      ],
      keyTakeaway:
        "RLS'nin açık olması tek başına yetmez; kuralın içinde `USING (true)` değil `auth.uid() = user_id` (ve INSERT/UPDATE için `WITH CHECK`) olmalıdır.",
    },
    visual: {
      title: "Canlı RLS Filtresi: 3 Farklı Politikayı Tablo Üzerinde Test Et",
      instruction:
        "RLS Kapalı, `USING (true)` ve `USING (auth.uid() = user_id)` arasında geçiş yaparak hangi satırların sızdığını gör.",
      playgroundType: "rls-policy-filter",
      ahaNote:
        "Gördüğün gibi `USING (true)` ile RLS kapalı olması arasında güvenlik açısından HİÇBİR fark yoktur!",
    },
    codeRadar: {
      title: "SQL Migration Dosyasında Kırmızı Bayrak Avı",
      subtitle: "AI'ın ürettiği Supabase SQL dosyasında bu satıra dikkat et:",
      fileName: "supabase/migrations/002_policies.sql",
      codeLines: [
        "ALTER TABLE notes ENABLE ROW LEVEL SECURITY;",
        "-- 🚨 TUZAK: Herkese tüm satırları açar!",
        'CREATE POLICY "allow_all" ON notes FOR SELECT USING (true);',
        "",
        "-- ✅ DOĞRU: Sadece satırın sahibi okuyabilir ve yazabilir:",
        'CREATE POLICY "owner_only" ON notes FOR ALL',
        "  USING (auth.uid() = user_id)",
        "  WITH CHECK (auth.uid() = user_id);",
      ],
      annotations: [
        {
          id: "trap-true",
          lineNumber: 3,
          label: "USING (true) Tuzağı",
          severity: "danger",
          explanation:
            "AI hızlıca çalışsın diye sıkça USING (true) koyar. Özel kullanıcı verisi içeren tablolarda bu kritik sızıntıdır.",
        },
        {
          id: "with-check",
          lineNumber: 8,
          label: "WITH CHECK Koruması",
          severity: "safe",
          explanation:
            "USING mevcut satırları okurken, WITH CHECK ise yeni satır eklerken başkasının user_id'siyle veri yazılmasını engeller.",
        },
      ],
      aiPromptTip:
        'AI\'a şu talimatı ver: "Supabase migration dosyalarındaki tüm `USING (true)` kurallarını denetle. Kullanıcıya özel tablolarda `USING (auth.uid() = user_id)` ve `WITH CHECK (auth.uid() = user_id)` uygula."',
    },
    reflexCheck: {
      prompt:
        "Supabase'de `notes` tablosunda RLS açık ama kural `USING (true)` olarak yazılmış. Bu tablo güvende mi?",
      options: [
        {
          id: "opt-safe",
          label: "Evet, RLS açık olduğu için güvenlidir.",
          isCorrect: false,
          feedback: "Hayır! USING (true) her satıra izin verir; güvenlik duvarı tamamen boşa düşer.",
        },
        {
          id: "opt-leak",
          label: "Hayır, USING (true) tüm satırları herkese açar; auth.uid() = user_id ile kısıtlanmalıdır.",
          isCorrect: true,
          feedback: "Mükemmel! RLS ancak doğru USING + WITH CHECK koşuluyla gerçek koruma sağlar.",
        },
      ],
    },
  },
  {
    slug: "cors-ve-idor-guvenlik-duvari",
    code: "SEC-03",
    track: "security",
    depth: "uygulama",
    availability: "active",
    title: "CORS Duvarı ve IDOR: URL'deki ID'yi Değiştirince Ne Olur?",
    subtitle:
      "Tarayıcı neden bazen isteği engeller (CORS) ve sunucu neden her kaydın sahibini doğrulamak zorundadır (IDOR)?",
    durationMinutes: 5,
    xpReward: 80,
    devTreeCategory: "security",
    devTreeNodeIds: ["sec-https-cors", "sec-auth", "sec-session-jwt"],
    linkedCaseSlug: "idor-invoice-exposure",
    analogy: {
      headline: "IDOR = Kargo Şubesinde Başkasının Takip Numarasını Söyleyip Paketini Almak",
      subtitle:
        "Sadece 'sipariş numarasını biliyor' diye birine paketi veremezsin; kimliğindeki isimle paketteki isim eşleşmelidir!",
      metaphorCards: [
        {
          id: "idor",
          role: "Sahiplik Kontrolsüz API",
          techName: "IDOR Açığı",
          emojiOrTag: "KRİTİK RİSK",
          description: "`/api/invoices/1042` yerine `1043` yazan kişi başkasının faturasını görebiliyorsa bu IDOR açığıdır.",
          visibility: "public",
        },
        {
          id: "ownership",
          role: "Kimlik Eşleştirme",
          techName: "WHERE id = $1 AND user_id = $2",
          emojiOrTag: "GERÇEK KİLİT",
          description: "Sunucu her zaman oturumdaki `session.user.id` ile istenen kaydın sahibini eşleştirmelidir.",
          visibility: "private",
        },
        {
          id: "cors",
          role: "Tarayıcı Güvenlik Görevlisi",
          techName: "CORS Politikası",
          emojiOrTag: "DOMAIN İZNİ",
          description: "Başka bir sitenin senin API'ne izinsiz istek atmasını engeller. `*` (herkese açık) yerine sadece kendi domain'ine izin ver.",
          visibility: "private",
        },
      ],
      keyTakeaway:
        "URL veya body içinden gelen hiçbir ID'ye güvenme; veritabanı sorgusuna her zaman `AND user_id = session.user.id` şartını ekle.",
    },
    visual: {
      title: "Canlı IDOR Deneyi: URL'deki Fatura Numarasını 1 Artır",
      instruction:
        "Önce Sahiplik Kontrolü kapalıyken #1043 faturasına geçip sızıntıyı gör, sonra kilidi açıp 403 engellemesini test et.",
      playgroundType: "idor-url-slider",
      ahaNote:
        "Saldırganlar otomatik script ile `/api/invoices/1`'den `/api/invoices/10000`'e kadar tüm müşterilerin verisini 10 saniyede çekebilir!",
    },
    codeRadar: {
      title: "Tek Satırlık Farkla IDOR Açığını Kapatmak",
      subtitle: "Sunucu sorgusunda `user_id` filtresinin olup olmadığına bak:",
      fileName: "src/app/api/invoices/[id]/route.ts",
      codeLines: [
        "const session = await getServerSession();",
        "// 🚨 IDOR AÇIĞI: Sadece fatura ID'sine bakıyor!",
        "const bad = await db.invoices.findUnique({ where: { id } });",
        "",
        "// ✅ GÜVENLİ: Fatura ID + Oturum Sahibi birlikte kontrol edilir:",
        "const safe = await db.invoices.findFirst({",
        "  where: { id, userId: session.user.id },",
        "});",
      ],
      annotations: [
        {
          id: "idor-bad",
          lineNumber: 3,
          label: "Sadece id ile Sorgu (IDOR)",
          severity: "danger",
          explanation:
            "Giriş yapmış herhangi biri başkasının fatura ID'sini tahmin ederek tüm kaydı okuyabilir.",
        },
        {
          id: "idor-safe",
          lineNumber: 7,
          label: "userId: session.user.id Şartı",
          severity: "safe",
          explanation:
            "Kayıt sadece hem ID tutuyorsa hem de oturumdaki kullanıcıya aitse döner; aksi halde 403/404 verilir.",
        },
      ],
      aiPromptTip:
        'AI\'a şu talimatı ver: "Tüm dinamik `[id]` API rotalarında IDOR kontrolü ekle: veritabanı sorgusunu her zaman `session.user.id` sahiplik filtresiyle sınırla ve eşleşmezse 403 Forbidden dön."',
    },
    reflexCheck: {
      prompt:
        "Giriş yapmış bir kullanıcı `/api/orders/500` yerine `/api/orders/501` yazarak başka bir müşterinin siparişini görebiliyor. Bu açığın adı ve çözümü nedir?",
      options: [
        {
          id: "opt-idor",
          label: "IDOR açığı — Sunucu sorgusunda `order.userId === session.user.id` sahiplik kontrolü eklenmeli.",
          isCorrect: true,
          feedback: "Tam isabet! IDOR en yaygın vibecoding açıklarından biridir ve çözümü sunucuda sahiplik kontrolüdür.",
        },
        {
          id: "opt-uuid",
          label: "Sadece ID'leri biraz daha uzun yapmak yeterlidir, yetki kontrolüne gerek yok.",
          isCorrect: false,
          feedback: "UUID tahmin etmeyi zorlaştırır ama yetki kontrolünün yerini asla tutmaz; link paylaşılırsa veri yine sızar.",
        },
      ],
    },
  },

  // =========================================================================
  // SEVİYE 3 — KIDEMLİ MİMAR (AKTİF)
  // =========================================================================
  {
    slug: "n-plus-one-ve-indexleme",
    code: "SYS-01",
    track: "systems",
    depth: "derinlik",
    availability: "active",
    title: "N+1 Sorgu Fırtınası ve B-Tree Index Mantığı",
    subtitle:
      "10 kullanıcıda uçan uygulama 100 kullanıcıda neden kilitlenir? Döngü içi sorguyu tek JOIN'e indirme.",
    durationMinutes: 6,
    xpReward: 100,
    devTreeCategory: "systems",
    devTreeNodeIds: ["db-indexing-tx", "sd-scalability"],
    linkedCaseSlug: "n-plus-one-collapse",
    analogy: {
      headline: "N+1 = Markete 100 Ürün İçin 100 Kez Tek Tek Gidip Gelmek",
      subtitle:
        "10 ürün varken fark etmezsin ama 500 kullanıcı geldiğinde veritabanına 501 ayrı istek atmak sunucuyu saniyeler içinde kilitler.",
      metaphorCards: [
        {
          id: "n-plus-one",
          role: "100 Ayrı Gidiş-Geliş",
          techName: "for (...) { await db.query() }",
          emojiOrTag: "DARBOĞAZ",
          description: "Önce 1 sorguda kullanıcıları çekip, sonra her kullanıcı için döngü içinde ayrı ayrı sipariş sorgusu atmak.",
          visibility: "public",
        },
        {
          id: "single-join",
          role: "Tek Alışveriş Listesi",
          techName: "JOIN / IN (...)",
          emojiOrTag: "1 SORGU",
          description: "Tüm kullanıcıları ve siparişlerini tek bir SQL JOIN sorgusuyla tek seferde veritabanından çekmek.",
          visibility: "private",
        },
        {
          id: "btree-index",
          role: "Kitabın İçindekiler Kısmı",
          techName: "CREATE INDEX ON orders(user_id)",
          emojiOrTag: "MİLİSANİYE HIZ",
          description: "Index yoksa veritabanı tüm tabloyu baştan sona (Seq Scan) tarar; B-Tree index aradığın satırı anında bulur.",
          visibility: "private",
        },
      ],
      keyTakeaway:
        "Kod incelemesinde `for` veya `.map()` döngüsünün içinde `await db...` veya `await supabase...` görüyorsan orada bir N+1 saatli bombası vardır.",
    },
    visual: {
      title: "Canlı Performans Ölçer: 10'dan 500 Kullanıcıya Çıkınca Ne Olur?",
      instruction:
        "Kullanıcı sayısını 500'e çıkarıp 'N+1 Sorgu' ile 'Tek JOIN + B-Tree Index' arasındaki dramatik farkı gör.",
      playgroundType: "n-plus-one-meter",
      ahaNote:
        "501 sorgu yerine 1 JOIN sorgusu = 200 kat daha hızlı yanıt ve veritabanı faturasında dev tasarruf!",
    },
    codeRadar: {
      title: "Döngü İçindeki Saatli Bombayı 2 Saniyede Yakala",
      subtitle: "AI'ın kolayca yazdığı ama canlıda siteyi çökerten desen:",
      fileName: "src/app/api/feed/route.ts",
      codeLines: [
        "const users = await db.users.findMany(); // 1 sorgu",
        "// 🚨 N+1 FELAKETİ: Her kullanıcı için ayrı DB sorgusu!",
        "for (const u of users) {",
        "  u.posts = await db.posts.findMany({ where: { userId: u.id } });",
        "}",
        "// ✅ DOĞRU: Tek sorguda JOIN / include ile çek:",
        "const fast = await db.users.findMany({ include: { posts: true } });",
      ],
      annotations: [
        {
          id: "loop-query",
          lineNumber: 4,
          label: "Döngü İçi await db.*",
          severity: "danger",
          explanation:
            "500 kullanıcı varsa veritabanına 500 ayrı ağ gidiş-gelişi yapılır ve bağlantı havuzu (connection pool) tükenir.",
        },
        {
          id: "eager-load",
          lineNumber: 7,
          label: "Tek Sorguda JOIN / include",
          severity: "safe",
          explanation:
            "İlişkili kayıtlar tek SQL sorgusunda getirilir; foreign key üzerinde B-Tree index varsa milisaniyeler içinde döner.",
        },
      ],
      aiPromptTip:
        'AI\'a şu talimatı ver: "Tüm API rotalarında döngü içinde yapılan veritabanı sorgularını (N+1) tespit et, tek JOIN/include sorgusuna dönüştür ve foreign key kolonlarına B-Tree INDEX ekle."',
    },
    reflexCheck: {
      prompt:
        "Dashboard sayfan 5 test kullanıcısıyla 40ms'de açılıyordu ama 200 gerçek kullanıcı gelince 8 saniyeye çıkıp zaman aşımına uğradı. İlk neyi kontrol edersin?",
      options: [
        {
          id: "opt-n1",
          label: "Döngü içinde veritabanı sorgusu (N+1) ve eksik foreign key index'lerini.",
          isCorrect: true,
          feedback: "Kesinlikle! Küçük veride gizlenen ama ölçeklenince patlayan klasik N+1 + Seq Scan problemidir.",
        },
        {
          id: "opt-font",
          label: "Sayfadaki butonların kenar yuvarlaklığını azaltırım.",
          isCorrect: false,
          feedback: "CSS değişiklikleri veritabanı sorgu darboğazını çözmez.",
        },
      ],
    },
  },
  {
    slug: "race-condition-ve-atomik-kilit",
    code: "SYS-02",
    track: "systems",
    depth: "derinlik",
    availability: "active",
    title: "Race Condition: Aynı Milisaniyede Gelen 2 İstek Sistemi Nasıl Kırar?",
    subtitle:
      "Tek kullanımlık kuponu 5 kez kullanan paralel istekler ve veritabanı transaction kilidi (`FOR UPDATE`).",
    durationMinutes: 6,
    xpReward: 100,
    devTreeCategory: "systems",
    devTreeNodeIds: ["db-indexing-tx", "sd-scalability"],
    linkedCaseSlug: "coupon-race-condition",
    analogy: {
      headline: "Race Condition = Aynı Biletin İki Gişeden Aynı Anda Satılması",
      subtitle:
        "İki gişe memuru aynı saniyede ekrana bakıp '1 koltuk boş' görürse ikisi de bileti satar! Çözüm: işlem bitene kadar o satırı kilitlemek.",
      metaphorCards: [
        {
          id: "check-then-act",
          role: "Kilitsiz Kontrol",
          techName: "SELECT → if → UPDATE",
          emojiOrTag: "YARIŞ DURUMU",
          description: "İki paralel istek aynı anda `used = false` okur ve ikisi de kuponu harcar!",
          visibility: "public",
        },
        {
          id: "atomic-update",
          role: "Tek Hamlede Kilitle & Güncelle",
          techName: "UPDATE ... WHERE used = false",
          emojiOrTag: "ATOMİK ÇÖZÜM",
          description: "Kontrol ve güncelleme tek bir atomik SQL satırında yapılır; sadece ilk istek satırı günceller, ikinci 0 satır alır.",
          visibility: "private",
        },
        {
          id: "for-update",
          role: "Sıraya Sokma Kilidi",
          techName: "BEGIN; SELECT ... FOR UPDATE; COMMIT;",
          emojiOrTag: "TRANSACTION",
          description: "Karmaşık bakiye/stok işlemlerinde satırı kilitleyerek 2. isteği sıraya sokar.",
          visibility: "private",
        },
      ],
      keyTakeaway:
        "Para, stok, kupon veya kredi düşerken asla 'önce SELECT ile bak, sonra JavaScript'te if yaz, sonra UPDATE at' yapma — atomik SQL veya Transaction kilidi kullan.",
    },
    visual: {
      title: "Canlı Düello: Aynı Milisaniyede 2 Paralel Kupon İsteği",
      instruction:
        "Önce Atomik Kilit kapalıyken 2 paralel istek gönderip çifte kullanımı gör, sonra kilidi açıp 409 Conflict korumasını test et.",
      playgroundType: "race-condition-duel",
      ahaNote:
        "Bakiye düşme, kupon kullanma ve stok azaltma kodlarında atomik SQL kullanmak finansal kayıpları %100 engeller.",
    },
    codeRadar: {
      title: "Check-Then-Act Tuzağını Atomik SQL'e Çevirmek",
      subtitle: "Finansal/kupon işlemlerinde bu iki desen arasındaki farkı tanı:",
      fileName: "src/app/api/coupons/redeem/route.ts",
      codeLines: [
        "// 🚨 RACE CONDITION: Paralel 2 istek ikisi de used=false okur!",
        "const c = await db.query('SELECT * FROM coupons WHERE code=$1');",
        "if (!c.used) { await db.query('UPDATE coupons SET used=true ...'); }",
        "",
        "// ✅ ATOMİK GÜVENLİ: Tek hamlede kilitleyip günceller:",
        "const updated = await db.query(",
        "  'UPDATE coupons SET used=true WHERE code=$1 AND used=false RETURNING *'",
        ");",
      ],
      annotations: [
        {
          id: "race-split",
          lineNumber: 2,
          label: "Ayrı SELECT + UPDATE (Tehlikeli)",
          severity: "danger",
          explanation:
            "SELECT ile UPDATE arasındaki birkaç milisaniyede başka bir istek araya girip aynı kuponu ikinci kez kullanabilir.",
        },
        {
          id: "atomic-sql",
          lineNumber: 7,
          label: "WHERE used = false ile Atomik UPDATE",
          severity: "safe",
          explanation:
            "PostgreSQL satır kilidi sayesinde aynı anda 100 istek gelse bile sadece 1 tanesi satırı güncelleyebilir; diğer 99'u 0 satır dönüp reddedilir.",
        },
      ],
      aiPromptTip:
        'AI\'a şu talimatı ver: "Kupon/bakiye/stok işlemlerindeki ayrı SELECT-sonra-UPDATE akışlarını kaldır. Koşullu atomik UPDATE (`WHERE used = false`) veya `SELECT ... FOR UPDATE` transaction kilidi kullan."',
    },
    reflexCheck: {
      prompt:
        "Tek kullanımlık bir hediye kartı kodu, kullanıcı aynı anda 2 sekmeden tıkladığında 2 kez bakiye ekledi. En doğru mimari çözüm nedir?",
      options: [
        {
          id: "opt-disable-btn",
          label: "Sadece Frontend'de butonu tıklanınca disable yapmak yeterlidir.",
          isCorrect: false,
          feedback:
            "Saldırgan 2 ayrı sekme veya cURL ile paralel istek atabilir; Frontend butonu kilitlemek sunucuyu korumaz.",
        },
        {
          id: "opt-atomic",
          label: "Veritabanında koşullu atomik UPDATE (`WHERE used = false`) veya `FOR UPDATE` transaction kilidi kullanmak.",
          isCorrect: true,
          feedback:
            "Mükemmel! Eşzamanlılık güvenliği her zaman veritabanı transaction/atomik işlem seviyesinde garanti edilir.",
        },
      ],
    },
  },
];

export const LESSONS: LessonModule[] = [...CORE_LESSONS, ...EXTENDED_LESSONS];

export function getLessonBySlug(slug: string): LessonModule | undefined {
  return LESSONS.find((lesson) => lesson.slug === slug);
}

export function getActiveLessons(): LessonModule[] {
  return LESSONS.filter((lesson) => lesson.availability === "active");
}

export function getLessonsForDevTreeNode(nodeId: string): LessonModule[] {
  return LESSONS.filter(
    (lesson) =>
      lesson.availability === "active" && lesson.devTreeNodeIds.includes(nodeId)
  );
}

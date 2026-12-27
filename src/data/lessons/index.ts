import type { LessonModule, LessonTier, LessonTierMeta } from "@/types/lesson";

export const LESSON_TIERS: Record<LessonTier, LessonTierMeta> = {
  0: {
    tier: 0,
    code: "SEVİYE 0",
    label: "Sıfır Kod, Tam Zihinsel Model",
    audience: "Hiç kod bilmeyen & ilk kez AI ile ürün yapanlar",
    description:
      "Tek satır kod yazmadan internetin, tarayıcının, sunucunun, API'lerin ve gizli anahtarların arka planda nasıl çalıştığını görsel olarak kavra.",
    accentText: "text-emerald-300",
    badgeClass: "border-emerald-400/35 bg-emerald-500/12 text-emerald-200",
    borderClass: "border-emerald-400/25",
  },
  1: {
    tier: 1,
    code: "SEVİYE 1",
    label: "Temel Sistem Denetçisi",
    audience: "AI çıktısını çalıştıran ama hata çıkınca tıkananlar",
    description:
      "HTTP durum kodlarını, veritabanı tablolarını, kimlik doğrulama ile yetki farkını ve canlıya alma (deploy) akışını oku.",
    accentText: "text-sky-300",
    badgeClass: "border-sky-400/35 bg-sky-500/12 text-sky-200",
    borderClass: "border-sky-400/25",
  },
  2: {
    tier: 2,
    code: "SEVİYE 2",
    label: "Güvenlik & Mimari Uzmanı",
    audience: "MVP yayınlayan & gerçek kullanıcı alan geliştiriciler",
    description:
      "RLS kuralları, CORS duvarı, IDOR sızıntıları, JWT/Session yönetimi ve Client-Server sınır güvenliğini denetle.",
    accentText: "text-amber-300",
    badgeClass: "border-amber-400/35 bg-amber-500/12 text-amber-200",
    borderClass: "border-amber-400/25",
  },
  3: {
    tier: 3,
    code: "SEVİYE 3",
    label: "Kıdemli Mimar",
    audience: "Profesyonel mühendisler & ölçekleyen ekipler",
    description:
      "N+1 sorgu fırtınaları, veritabanı indexleri, Race Condition kilitleri, Webhook güvenliği ve ölçeklenebilir sistem tasarımı.",
    accentText: "text-rose-300",
    badgeClass: "border-rose-400/35 bg-rose-500/12 text-rose-200",
    borderClass: "border-rose-400/25",
  },
};

export const LESSONS: LessonModule[] = [
  // =========================================================================
  // SEVİYE 0 — AKTİF DERSLER
  // =========================================================================
  {
    slug: "tarayici-vs-sunucu",
    code: "L0-01",
    tier: 0,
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
    code: "L0-02",
    tier: 0,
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
    code: "L0-03",
    tier: 0,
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
    code: "L0-04",
    tier: 0,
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
    code: "L0-05",
    tier: 0,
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
  // SEVİYE 1 — TEMEL SİSTEM DENETÇİSİ (FAZ 7)
  // =========================================================================
  {
    slug: "http-durum-kodlari-ve-hata-avciligi",
    code: "L1-01",
    tier: 1,
    availability: "coming-soon",
    title: "HTTP Durum Kodları ve Async Hata Avcılığı",
    subtitle:
      "Sonsuz dönen loading ikonlarını, kopan istekleri ve sessiz yutulan hataları yakalama rehberi.",
    durationMinutes: 4,
    xpReward: 60,
    devTreeCategory: "cs",
    devTreeNodeIds: ["cs-networks", "web-devtools"],
    linkedCaseSlug: "infinite-loading-cors",
  },
  {
    slug: "git-deploy-ve-ortam-farklari",
    code: "L1-02",
    tier: 1,
    availability: "coming-soon",
    title: '"Bende Çalışıyor": Localhost, Vercel ve Ortam Değişkenleri',
    subtitle:
      "Bilgisayarında çalışan kod canlıya çıkınca neden patlar? Build, Runtime ve Env ayrımı.",
    durationMinutes: 4,
    xpReward: 60,
    devTreeCategory: "tools",
    devTreeNodeIds: ["tools"],
  },

  // =========================================================================
  // SEVİYE 2 — GÜVENLİK & MİMARİ UZMANI (FAZ 7)
  // =========================================================================
  {
    slug: "supabase-rls-kapi-bekcisi",
    code: "L2-01",
    tier: 2,
    availability: "coming-soon",
    title: "Row Level Security (RLS): Veritabanının Görünmez Bekçisi",
    subtitle:
      "Tablo bazlı erişim yerine satır bazlı `auth.uid() = user_id` filtresinin nasıl çalıştığını görselleştir.",
    durationMinutes: 5,
    xpReward: 80,
    devTreeCategory: "security",
    devTreeNodeIds: ["sec-rls", "db-relational"],
    linkedCaseSlug: "rls-open-database",
  },
  {
    slug: "cors-ve-idor-guvenlik-duvari",
    code: "L2-02",
    tier: 2,
    availability: "coming-soon",
    title: "CORS Duvarı ve IDOR: URL'deki ID'yi Değiştirince Ne Olur?",
    subtitle:
      "Tarayıcı neden bazen isteği engeller (CORS) ve sunucu neden her kaydın sahibini doğrulamak zorundadır (IDOR)?",
    durationMinutes: 5,
    xpReward: 80,
    devTreeCategory: "security",
    devTreeNodeIds: ["sec-https-cors", "sec-auth", "sec-session-jwt"],
    linkedCaseSlug: "idor-invoice-exposure",
  },

  // =========================================================================
  // SEVİYE 3 — KIDEMLİ MİMAR (FAZ 7)
  // =========================================================================
  {
    slug: "n-plus-one-ve-indexleme",
    code: "L3-01",
    tier: 3,
    availability: "coming-soon",
    title: "N+1 Sorgu Fırtınası ve B-Tree Index Mantığı",
    subtitle:
      "10 kullanıcıda uçan uygulama 100 kullanıcıda neden kilitlenir? Döngü içi sorguyu tek JOIN'e indirme.",
    durationMinutes: 6,
    xpReward: 100,
    devTreeCategory: "systems",
    devTreeNodeIds: ["db-indexing-tx", "sd-scalability"],
    linkedCaseSlug: "n-plus-one-collapse",
  },
  {
    slug: "race-condition-ve-atomik-kilit",
    code: "L3-02",
    tier: 3,
    availability: "coming-soon",
    title: "Race Condition: Aynı Milisaniyede Gelen 2 İstek Sistemi Nasıl Kırar?",
    subtitle:
      "Tek kullanımlık kuponu 5 kez kullanan paralel istekler ve veritabanı transaction kilidi (`FOR UPDATE`).",
    durationMinutes: 6,
    xpReward: 100,
    devTreeCategory: "systems",
    devTreeNodeIds: ["db-indexing-tx", "sd-scalability"],
    linkedCaseSlug: "coupon-race-condition",
  },
];

export function getLessonBySlug(slug: string): LessonModule | undefined {
  return LESSONS.find((lesson) => lesson.slug === slug);
}

export function getActiveLessons(): LessonModule[] {
  return LESSONS.filter((lesson) => lesson.availability === "active");
}

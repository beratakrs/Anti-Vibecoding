import type { CaseSlug } from "@/types/case";

export type PreFlightGroupId =
  | "secrets-env"
  | "auth-rls"
  | "api-payments"
  | "scale-ai";

export interface PreFlightCheckItem {
  id: string;
  group: PreFlightGroupId;
  title: string;
  whyItMatters: string;
  severity: "kritik" | "yuksek" | "orta";
  lessonSlug?: string;
  caseSlug?: CaseSlug;
  quickAuditPrompt: string;
}

export const PREFLIGHT_GROUPS: {
  id: PreFlightGroupId;
  title: string;
  subtitle: string;
}[] = [
  {
    id: "secrets-env",
    title: "1. Gizli Anahtarlar & Ortam Değişkenleri",
    subtitle: "Fatura patlamasını ve şifre sızıntısını canlıya çıkmadan önle.",
  },
  {
    id: "auth-rls",
    title: "2. Kimlik, Yetki & Veritabanı (RLS / IDOR)",
    subtitle: "Kullanıcıların birbirinin verisine erişmesini çekirdekte engelle.",
  },
  {
    id: "api-payments",
    title: "3. Ağ, API, Hata Yönetimi & Ödeme",
    subtitle: "Sonsuz loading, 404, localhost ve sahte ödeme açıklarını kapat.",
  },
  {
    id: "scale-ai",
    title: "4. Ölçekleme, Eşzamanlılık & AI Güvenliği",
    subtitle: "Trafik geldiğinde çökmemek ve AI botunun kandırılmaması için son kontrol.",
  },
];

export const PREFLIGHT_ITEMS: PreFlightCheckItem[] = [
  {
    id: "pf-no-public-secrets",
    group: "secrets-env",
    title: "Hiçbir gizli API anahtarı `NEXT_PUBLIC_` veya `VITE_` önekiyle başlamıyor",
    whyItMatters:
      "Bu öneklerle başlayan tüm anahtarlar kullanıcının tarayıcısına düz metin olarak iner ve dakikalar içinde çalınır.",
    severity: "kritik",
    lessonSlug: "env-ve-gizli-anahtarlar",
    caseSlug: "f12-api-key-leak",
    quickAuditPrompt:
      "Tüm projeyi tara: NEXT_PUBLIC_ veya client bileşenleri içinde kullanılan gizli API anahtarlarını (OpenAI, Stripe Secret, Service Role) bul ve sunucu route handler'larına taşı.",
  },
  {
    id: "pf-gitignore-env",
    group: "secrets-env",
    title: "`.env.local` dosyası `.gitignore` içinde ve canlı panelde (Vercel) tanımlı",
    whyItMatters:
      "`.env.local` GitHub'a giderse anahtarların sızar; Vercel paneline eklemeyi unutursan canlıda 500 hatası alırsın.",
    severity: "kritik",
    lessonSlug: "git-deploy-ve-ortam-farklari",
    caseSlug: "localhost-in-production",
    quickAuditPrompt:
      ".gitignore dosyasının tüm .env*.local dosyalarını dışladığını doğrula ve projede kullanılan tüm process.env anahtarlarını .env.example dosyasında listele.",
  },
  {
    id: "pf-no-localhost",
    group: "secrets-env",
    title: "Kod içinde sabit `http://localhost:3000` veya `127.0.0.1` URL'si kalmadı",
    whyItMatters:
      "Sabit localhost adresleri kendi bilgisayarında çalışır ama canlıya çıkınca her ziyaretçinin cihazında ERR_CONNECTION_REFUSED verir.",
    severity: "yuksek",
    lessonSlug: "git-deploy-ve-ortam-farklari",
    caseSlug: "localhost-in-production",
    quickAuditPrompt:
      'Projede "localhost" ve "127.0.0.1" geçen tüm fetch/API çağrılarını bul; aynı uygulamadaki rotaları göreli "/api/..." yoluna çevir.',
  },
  {
    id: "pf-rls-enabled",
    group: "auth-rls",
    title: "Tüm kullanıcı tablolarında Supabase RLS açık ve `USING (true)` tuzağı yok",
    whyItMatters:
      "RLS kapalıysa veya USING (true) yazıldıysa anon anahtarı olan herkes tüm kullanıcı verilerini tek sorguda indirebilir.",
    severity: "kritik",
    lessonSlug: "supabase-rls-kapi-bekcisi",
    caseSlug: "rls-open-database",
    quickAuditPrompt:
      "Tüm SQL migration dosyalarını tara: her tabloda ENABLE ROW LEVEL SECURITY açık olsun ve kullanıcı tablolarında USING (auth.uid() = user_id) + WITH CHECK kuralları bulunsun.",
  },
  {
    id: "pf-server-admin-guard",
    group: "auth-rls",
    title: "Admin ve hassas API rotaları sadece arayüzde gizlenmiyor, sunucuda 401/403 ile korunuyor",
    whyItMatters:
      "Butonu arayüzde gizlemek güvenlik değildir; doğrudan `/api/admin/...` çağıran herkes veriye erişebilir.",
    severity: "kritik",
    lessonSlug: "tarayici-vs-sunucu",
    caseSlug: "hidden-admin-button",
    quickAuditPrompt:
      "src/app/api altındaki tüm hassas/admin rotalarının başında sunucu oturum ve rol kontrolü (401/403) olduğunu doğrula; client'tan gelen role/isAdmin parametrelerine güvenme.",
  },
  {
    id: "pf-idor-ownership",
    group: "auth-rls",
    title: "Dinamik `[id]` rotalarında sahiplik kontrolü (IDOR koruması) var",
    whyItMatters:
      "URL'deki ID'yi 1 artırarak (`/api/invoices/1043`) başkasının faturasına erişilmesini engeller.",
    severity: "kritik",
    lessonSlug: "cors-ve-idor-guvenlik-duvari",
    caseSlug: "idor-invoice-exposure",
    quickAuditPrompt:
      "Tüm dinamik [id] API rotalarında veritabanı sorgusuna `user_id = session.user.id` sahiplik filtresi ekle ve başkasının kaydı istenirse 403 Forbidden dön.",
  },
  {
    id: "pf-try-catch-finally",
    group: "api-payments",
    title: "Tüm `fetch()` çağrılarında `res.ok` kontrolü ve `try/catch/finally` var",
    whyItMatters:
      "Sunucu 404/500 döndüğünde sonsuz dönen loading ikonlarını ve sessizce donan butonları önler.",
    severity: "yuksek",
    lessonSlug: "http-durum-kodlari-ve-hata-avciligi",
    caseSlug: "broken-button-404",
    quickAuditPrompt:
      "Tüm client fetch çağrılarını try/catch/finally içine al, if (!res.ok) kontrolü ekle ve setLoading(false) çağrısını mutlaka finally bloğuna yerleştir.",
  },
  {
    id: "pf-cors-strict",
    group: "api-payments",
    title: "CORS başlıkları `*` yerine yalnızca izinli domain'lere açık",
    whyItMatters:
      "Yanlış CORS ayarları hem canlıda API çağrılarını kırar hem de yetkisiz sitelerin istek atmasına kapı aralar.",
    severity: "orta",
    lessonSlug: "cors-ve-idor-guvenlik-duvari",
    caseSlug: "infinite-loading-cors",
    quickAuditPrompt:
      "API CORS ayarlarını kontrol et: wildcard (*) yerine sadece kendi production/preview origin'lerine izin ver ve OPTIONS preflight isteklerini doğru yanıtla.",
  },
  {
    id: "pf-webhook-hmac",
    group: "api-payments",
    title: "Ödeme/Webhook rotalarında ham gövde (`rawBody`) ile HMAC imza doğrulaması yapılıyor",
    whyItMatters:
      "İmza kontrolü yoksa saldırgan sahte JSON göndererek ödeme yapmadan Pro üyelik açabilir.",
    severity: "kritik",
    caseSlug: "webhook-fake-payment",
    quickAuditPrompt:
      "Tüm /api/webhooks/* rotalarında req.text() ile ham gövdeyi okuyup kriptografik HMAC imza doğrulaması yap ve aynı event.id'nin iki kez işlenmesini (idempotency) engelle.",
  },
  {
    id: "pf-no-n-plus-one",
    group: "scale-ai",
    title: "Döngü içinde veritabanı sorgusu (N+1) yok ve foreign key'ler indexli",
    whyItMatters:
      "10 kullanıcıda hızlı görünen sayfa 100+ kullanıcıda veritabanını kilitleyip zaman aşımına düşer.",
    severity: "yuksek",
    lessonSlug: "n-plus-one-ve-indexleme",
    caseSlug: "n-plus-one-collapse",
    quickAuditPrompt:
      "API rotalarında for/map döngüsü içinde await db/supabase sorgusu (N+1) var mı tara, tek JOIN/include sorgusuna indir ve foreign key kolonlarına B-Tree index ekle.",
  },
  {
    id: "pf-atomic-transactions",
    group: "scale-ai",
    title: "Bakiye, stok ve kupon işlemlerinde atomik SQL / Transaction kilidi kullanılıyor",
    whyItMatters:
      "Aynı milisaniyede gelen 2 paralel isteğin tek kullanımlık kuponu veya bakiyeyi iki kez harcamasını (Race Condition) önler.",
    severity: "yuksek",
    lessonSlug: "race-condition-ve-atomik-kilit",
    caseSlug: "coupon-race-condition",
    quickAuditPrompt:
      "Kupon, kredi veya stok düşen tüm endpoint'lerde ayrı SELECT-sonra-UPDATE akışlarını koşullu atomik UPDATE (WHERE used=false) veya SELECT ... FOR UPDATE transaction'ına çevir.",
  },
  {
    id: "pf-ai-tool-session-bound",
    group: "scale-ai",
    title: "AI Agent / LLM tool fonksiyonları `userId` parametresini modelden değil sunucu oturumundan alıyor",
    whyItMatters:
      "Prompt Injection ile kandırılan bir botun başka müşterilerin verisini sorgulamasını fiziksel olarak imkânsız kılar.",
    severity: "kritik",
    caseSlug: "ai-prompt-injection-tool",
    quickAuditPrompt:
      "Tüm AI Agent / LLM tool şemalarından userId/tenantId/role parametrelerini kaldır ve tool execute fonksiyonlarını sunucudaki doğrulanmış session.user.id'ye zorunlu bağla.",
  },
];

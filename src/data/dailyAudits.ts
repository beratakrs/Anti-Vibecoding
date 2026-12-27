import type { CaseSlug } from "@/types/case";

export interface DailyAuditQuestion {
  id: string;
  code: string;
  title: string;
  category: string;
  fileName: string;
  prompt: string;
  codeLines: string[];
  bugLineNumber: number;
  explanation: string;
  fixSnippet: string;
  xpReward: number;
  relatedCaseSlug?: CaseSlug;
  relatedLessonSlug?: string;
}

export const DAILY_AUDIT_QUESTIONS: DailyAuditQuestion[] = [
  {
    id: "daily-env-leak",
    code: "DA-01",
    title: "Tarayıcıya Sızan Gizli Anahtar",
    category: "Güvenlik & .env",
    fileName: "src/components/SummaryBox.tsx",
    prompt: "Bu 6 satırlık AI kodunda üretimde faturanı patlatacak kritik güvenlik satırına tıkla:",
    codeLines: [
      '"use client";',
      "export async function summarize(text: string) {",
      "  const key = process.env.NEXT_PUBLIC_OPENAI_KEY;",
      '  const res = await fetch("https://api.openai.com/v1/responses", {',
      '    method: "POST",',
      "    headers: { Authorization: `Bearer ${key}` },",
      "  });",
      "  return res.json();",
      "}",
    ],
    bugLineNumber: 3,
    explanation:
      "`NEXT_PUBLIC_` önekiyle tanımlanan her değişken tarayıcıya indirilen JS paketine düz metin olarak gömülür. OpenAI anahtarı yalnızca sunucu rotasında (`process.env.OPENAI_API_KEY`) okunmalıdır.",
    fixSnippet: '// Client → fetch("/api/summarize") | Server → process.env.OPENAI_API_KEY',
    xpReward: 25,
    relatedCaseSlug: "f12-api-key-leak",
    relatedLessonSlug: "env-ve-gizli-anahtarlar",
  },
  {
    id: "daily-rls-true",
    code: "DA-02",
    title: "Sahte RLS Kilidi (USING true)",
    category: "Veritabanı & RLS",
    fileName: "supabase/migrations/004_notes.sql",
    prompt: "RLS açık görünmesine rağmen tüm kullanıcı notlarını herkese sızdıran satıra tıkla:",
    codeLines: [
      "CREATE TABLE private_notes (id uuid, user_id uuid, body text);",
      "ALTER TABLE private_notes ENABLE ROW LEVEL SECURITY;",
      'CREATE POLICY "read_notes" ON private_notes',
      "  FOR SELECT",
      "  USING (true);",
    ],
    bugLineNumber: 5,
    explanation:
      "`USING (true)` kuralı veritabanındaki her satıra koşulsuz erişim verir — RLS'nin açık olmasını tamamen anlamsızlaştırır.",
    fixSnippet: "USING (auth.uid() = user_id)",
    xpReward: 25,
    relatedCaseSlug: "rls-open-database",
    relatedLessonSlug: "supabase-rls-kapi-bekcisi",
  },
  {
    id: "daily-idor-invoice",
    code: "DA-03",
    title: "URL Değiştirerek Başkasının Faturası",
    category: "Auth & IDOR",
    fileName: "src/app/api/invoices/[id]/route.ts",
    prompt: "Giriş yapmış bir kullanıcının başkasının faturasını okumasına izin veren satıra tıkla:",
    codeLines: [
      "export async function GET(_req: Request, { params }: Ctx) {",
      "  const session = await getServerSession();",
      '  if (!session) return Response.json({ error: "401" }, { status: 401 });',
      "  const invoice = await db.invoices.findUnique({ where: { id: params.id } });",
      "  return Response.json(invoice);",
      "}",
    ],
    bugLineNumber: 4,
    explanation:
      "Oturum kontrol edilmiş (401) ama faturanın `session.user.id` kullanıcısına ait olduğu kontrol edilmemiş! Saldırgan `params.id`'yi değiştirerek tüm faturaları çekebilir (IDOR).",
    fixSnippet: "await db.invoices.findFirst({ where: { id: params.id, userId: session.user.id } })",
    xpReward: 25,
    relatedCaseSlug: "idor-invoice-exposure",
    relatedLessonSlug: "cors-ve-idor-guvenlik-duvari",
  },
  {
    id: "daily-n-plus-one",
    code: "DA-04",
    title: "100 Kullanıcıda Çöken Döngü",
    category: "SQL & Performans",
    fileName: "src/app/api/orders/route.ts",
    prompt: "Trafik arttığında veritabanı bağlantı havuzunu tüketen N+1 satırına tıkla:",
    codeLines: [
      "export async function GET() {",
      "  const users = await db.users.findMany({ take: 200 });",
      "  for (const user of users) {",
      "    user.orders = await db.orders.findMany({ where: { userId: user.id } });",
      "  }",
      "  return Response.json(users);",
      "}",
    ],
    bugLineNumber: 4,
    explanation:
      "Döngü içinde `await db.orders.findMany` çağırmak 200 kullanıcı için 201 ayrı SQL sorgusu üretir. Tek JOIN / `include` sorgusuyla 1 sorguya indirilmelidir.",
    fixSnippet: "const users = await db.users.findMany({ take: 200, include: { orders: true } });",
    xpReward: 25,
    relatedCaseSlug: "n-plus-one-collapse",
    relatedLessonSlug: "n-plus-one-ve-indexleme",
  },
  {
    id: "daily-localhost-prod",
    code: "DA-05",
    title: "Bende Çalışıyor, Canlıda Patladı",
    category: "Deploy & Ağ",
    fileName: "src/components/MenuLoader.tsx",
    prompt: "Vercel'de yayına alındığında tüm ziyaretçilerde `ERR_CONNECTION_REFUSED` veren satıra tıkla:",
    codeLines: [
      '"use client";',
      "export async function fetchMenu() {",
      '  const res = await fetch("http://localhost:3000/api/menu");',
      '  if (!res.ok) throw new Error("Menü alınamadı");',
      "  return res.json();",
      "}",
    ],
    bugLineNumber: 3,
    explanation:
      "`localhost:3000` her ziyaretçinin kendi cihazını işaret eder. Aynı Next.js uygulamasındaki API rotaları için her zaman göreli `/api/menu` yolu kullanılmalıdır.",
    fixSnippet: 'const res = await fetch("/api/menu");',
    xpReward: 25,
    relatedCaseSlug: "localhost-in-production",
    relatedLessonSlug: "git-deploy-ve-ortam-farklari",
  },
  {
    id: "daily-webhook-hmac",
    code: "DA-06",
    title: "Sahte Ödeme Webhook Tuzağı",
    category: "Ödeme & Güvenlik",
    fileName: "src/app/api/webhooks/stripe/route.ts",
    prompt: "Saldırganın ödeme yapmadan Pro üyelik açmasına sebep olan satıra tıkla:",
    codeLines: [
      "export async function POST(req: Request) {",
      "  const event = await req.json();",
      '  if (event.type === "checkout.session.completed") {',
      "    await db.users.upgradeToPro(event.data.userId);",
      "  }",
      "  return Response.json({ ok: true });",
      "}",
    ],
    bugLineNumber: 2,
    explanation:
      "`stripe-signature` başlığı ve ham gövde (`await req.text()`) HMAC ile doğrulanmadan `req.json()` kabul edilirse, herkes cURL ile sahte ödeme bildirimi gönderebilir.",
    fixSnippet: 'const event = stripe.webhooks.constructEvent(await req.text(), sig!, secret);',
    xpReward: 25,
    relatedCaseSlug: "webhook-fake-payment",
  },
  {
    id: "daily-ai-tool-injection",
    code: "DA-07",
    title: "LLM Tool Prompt Injection Açığı",
    category: "AI Güvenliği",
    fileName: "src/app/api/chat/route.ts",
    prompt: "Prompt Injection ile kandırılan botun başka müşterinin verisini çekmesine yol açan satıra tıkla:",
    codeLines: [
      "const getUserOrders = tool({",
      '  description: "Kullanıcının siparişlerini getirir",',
      "  parameters: z.object({ userId: z.string() }),",
      "  execute: async ({ userId }) => db.orders.findMany({ where: { userId } }),",
      "});",
    ],
    bugLineNumber: 3,
    explanation:
      "`userId` parametresi LLM'den alınırsa saldırgan sohbetten başka bir ID verdirip başkasının siparişlerini okuyabilir. Kimlik sunucu oturumundan (`session.user.id`) zorunlu bağlanmalıdır.",
    fixSnippet: "parameters: z.object({}), execute: async () => db.orders.findMany({ where: { userId: session.user.id } })",
    xpReward: 25,
    relatedCaseSlug: "ai-prompt-injection-tool",
  },
  {
    id: "daily-race-condition",
    code: "DA-08",
    title: "Paralel İstekle Çifte Kupon",
    category: "Concurrency",
    fileName: "src/app/api/coupon/route.ts",
    prompt: "Aynı milisaniyede gelen 2 isteğin tek kullanımlık kuponu 2 kez kullanmasına yol açan akışa tıkla:",
    codeLines: [
      "const coupon = await db.coupons.findUnique({ where: { code } });",
      "if (!coupon || coupon.used) return Response.json({ error: 'Geçersiz' }, { status: 400 });",
      "await db.coupons.update({ where: { code }, data: { used: true } });",
      "await db.wallets.addCredit(userId, 500);",
      "return Response.json({ ok: true });",
    ],
    bugLineNumber: 3,
    explanation:
      "Ayrı `findUnique` + `update` (check-then-act) arasında paralel 2. istek de `used: false` okur. Koşullu atomik `UPDATE ... WHERE code=$1 AND used=false` kullanılmalıdır.",
    fixSnippet: "UPDATE coupons SET used = true WHERE code = $1 AND used = false RETURNING *",
    xpReward: 25,
    relatedCaseSlug: "coupon-race-condition",
    relatedLessonSlug: "race-condition-ve-atomik-kilit",
  },
];

export function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Deterministic daily pick based on calendar day so everyone gets the same Daily Audit. */
export function getDailyAuditForDate(dateKey: string): DailyAuditQuestion {
  const [y, m, d] = dateKey.split("-").map(Number);
  const daySeed = (y || 2026) * 366 + (m || 1) * 31 + (d || 1);
  const idx = Math.abs(daySeed) % DAILY_AUDIT_QUESTIONS.length;
  return DAILY_AUDIT_QUESTIONS[idx];
}

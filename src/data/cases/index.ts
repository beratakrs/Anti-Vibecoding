import type { CaseCatalogItem, CaseScenario, CaseSlug, TreeDomainId } from "@/types/case";
import { CASE_00A_BROKEN_BUTTON_404 } from "./case-00a-broken-button-404";
import { CASE_00B_HIDDEN_ADMIN_BUTTON } from "./case-00b-hidden-admin-button";
import { CASE_00C_LOCALHOST_IN_PROD } from "./case-00c-localhost-in-prod";
import { CASE_01_API_LEAK } from "./case-01-api-leak";
import { CASE_02_RLS_OPEN_DOOR } from "./case-02-rls-open-door";
import { CASE_03_INFINITE_LOADING_CORS } from "./case-03-infinite-loading-cors";
import { CASE_04_IDOR_INVOICE } from "./case-04-idor-invoice";
import { CASE_05_N_PLUS_ONE_COLLAPSE } from "./case-05-n-plus-one";
import { CASE_06_COUPON_RACE } from "./case-06-coupon-race";
import { CASE_07_WEBHOOK_FAKE_PAYMENT } from "./case-07-webhook-fake-payment";
import { CASE_08_AI_PROMPT_INJECTION } from "./case-08-ai-prompt-injection";
import { CASE_09_GIT_ROLLBACK } from "./case-09-git-rollback";
import { CASE_10_VERCEL_ENV_500 } from "./case-10-vercel-env-500";
import { CASE_11_SQL_INJECTION } from "./case-11-sql-injection";
import { CASE_12_RATE_LIMIT_STORM } from "./case-12-rate-limit-storm";
import { CASE_13_CDN_CACHE_LEAK } from "./case-13-cdn-cache-leak";

export interface TreeDomainMeta {
  id: TreeDomainId;
  order: number;
  title: string;
  subtitle: string;
  description: string;
}

export const ARCHITECTURE_TREE_DOMAINS: TreeDomainMeta[] = [
  {
    id: "client-network",
    order: 1,
    title: "İstemci & Ağ Temelleri",
    subtitle: "Tarayıcı, JS Bundle, HTTP & CORS",
    description:
      "Tarayıcıda neyin açıkta olduğunu, F12 Network okumayı ve HTTP istek-yanıt döngüsünü kavra.",
  },
  {
    id: "database-rls",
    order: 2,
    title: "Veritabanı, SQL & RLS",
    subtitle: "PostgreSQL, Satır Yetkisi & Sorgu Güvenliği",
    description:
      "Frontend filtresi yerine veritabanı çekirdeğinde yetkilendirme (RLS) ve güvenli şema tasarımı.",
  },
  {
    id: "auth-security",
    order: 3,
    title: "Kimlik & Yetki Sınırları",
    subtitle: "Session, JWT, IDOR & Ownership",
    description:
      "Giriş yapmış bir kullanıcının başkasının kaynağına erişmesini sunucu katmanında engelle.",
  },
  {
    id: "scale-performance",
    order: 4,
    title: "Ölçekleme & Performans",
    subtitle: "N+1 SQL, Index, Caching & Transaction",
    description:
      "100+ eşzamanlı kullanıcı geldiğinde sistemi kilitleyen darboğazları ve race condition'ları çöz.",
  },
];

const ALL_SCENARIOS: CaseScenario[] = [
  CASE_00A_BROKEN_BUTTON_404,
  CASE_00B_HIDDEN_ADMIN_BUTTON,
  CASE_00C_LOCALHOST_IN_PROD,
  CASE_01_API_LEAK,
  CASE_02_RLS_OPEN_DOOR,
  CASE_03_INFINITE_LOADING_CORS,
  CASE_04_IDOR_INVOICE,
  CASE_05_N_PLUS_ONE_COLLAPSE,
  CASE_06_COUPON_RACE,
  CASE_07_WEBHOOK_FAKE_PAYMENT,
  CASE_08_AI_PROMPT_INJECTION,
  CASE_09_GIT_ROLLBACK,
  CASE_10_VERCEL_ENV_500,
  CASE_11_SQL_INJECTION,
  CASE_12_RATE_LIMIT_STORM,
  CASE_13_CDN_CACHE_LEAK,
];

export const CASE_CATALOG: CaseCatalogItem[] = ALL_SCENARIOS.map((s) => ({
  slug: s.slug,
  code: s.code,
  number: s.number,
  title: s.title,
  tagline: s.tagline,
  category: s.category,
  treeDomainId: s.treeDomainId,
  difficulty: s.difficulty,
  xpReward: s.xpReward,
  estimatedMinutes: s.estimatedMinutes,
  availability: s.availability,
  workbenchType: s.workbenchType ?? "browser-devtools",
}));

const ACTIVE_SCENARIOS: Record<CaseSlug, CaseScenario> = {
  "broken-button-404": CASE_00A_BROKEN_BUTTON_404,
  "hidden-admin-button": CASE_00B_HIDDEN_ADMIN_BUTTON,
  "localhost-in-production": CASE_00C_LOCALHOST_IN_PROD,
  "f12-api-key-leak": CASE_01_API_LEAK,
  "rls-open-database": CASE_02_RLS_OPEN_DOOR,
  "infinite-loading-cors": CASE_03_INFINITE_LOADING_CORS,
  "idor-invoice-exposure": CASE_04_IDOR_INVOICE,
  "n-plus-one-collapse": CASE_05_N_PLUS_ONE_COLLAPSE,
  "coupon-race-condition": CASE_06_COUPON_RACE,
  "webhook-fake-payment": CASE_07_WEBHOOK_FAKE_PAYMENT,
  "ai-prompt-injection-tool": CASE_08_AI_PROMPT_INJECTION,
  "git-broken-deploy-rollback": CASE_09_GIT_ROLLBACK,
  "vercel-missing-env-500": CASE_10_VERCEL_ENV_500,
  "sql-injection-login-bypass": CASE_11_SQL_INJECTION,
  "bot-rate-limit-storm": CASE_12_RATE_LIMIT_STORM,
  "cdn-public-cache-leak": CASE_13_CDN_CACHE_LEAK,
};

export function getCaseScenario(slug: string): CaseScenario | null {
  return ACTIVE_SCENARIOS[slug as CaseSlug] ?? null;
}

export function getAllCaseScenarios(): CaseScenario[] {
  return ALL_SCENARIOS;
}

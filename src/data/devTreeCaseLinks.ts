import { CASE_CATALOG } from "@/data/cases";
import { DEV_TREE_NODE_MAP, DEV_TREE_NODES, type DevTreeStatus } from "@/data/devTreeData";
import { LESSONS } from "@/data/lessons";
import type { CaseCatalogItem, CaseSlug } from "@/types/case";

/**
 * Bidirectional bridge between DevTree engineering concepts and Anti-Vibecoding Arena cases.
 */
export const DEV_TREE_CASE_LINKS: Record<string, CaseSlug[]> = {
  "web-devtools": ["broken-button-404", "f12-api-key-leak", "infinite-loading-cors"],
  "sec-env-keys": ["f12-api-key-leak"],
  "sec-rls": ["rls-open-database", "ai-prompt-injection-tool"],
  "db-relational": ["rls-open-database", "n-plus-one-collapse", "sql-injection-login-bypass"],
  "sec-https-cors": ["infinite-loading-cors"],
  "cs-networks": ["broken-button-404", "localhost-in-production", "infinite-loading-cors", "bot-rate-limit-storm"],
  "sec-auth": ["hidden-admin-button", "idor-invoice-exposure", "webhook-fake-payment", "sql-injection-login-bypass"],
  "sec-session-jwt": ["hidden-admin-button", "idor-invoice-exposure"],
  "db-indexing-tx": ["n-plus-one-collapse", "coupon-race-condition"],
  "sd-scalability": ["n-plus-one-collapse", "coupon-race-condition", "bot-rate-limit-storm", "cdn-public-cache-leak"],
  tools: ["git-broken-deploy-rollback", "vercel-missing-env-500"],
  "ai-code-review": [
    "f12-api-key-leak",
    "rls-open-database",
    "localhost-in-production",
    "ai-prompt-injection-tool",
  ],
};

export function getLinkedCasesForNode(nodeId: string): CaseCatalogItem[] {
  const slugs = DEV_TREE_CASE_LINKS[nodeId];
  if (!slugs || slugs.length === 0) return [];
  return slugs
    .map((slug) => CASE_CATALOG.find((c) => c.slug === slug))
    .filter((item): item is CaseCatalogItem => Boolean(item));
}

/**
 * Computes live status for every DevTree node based on completed Arena cases.
 * - Direct linked nodes become "mastered" when all linked cases are solved, or "learning" when partially solved.
 * - Parent/ancestor branches automatically reflect progress of their descendants.
 */
export function computeDynamicNodeStatuses(
  completedSlugs: CaseSlug[],
  completedLessonSlugs: string[] = []
): Record<string, DevTreeStatus> {
  const completedSet = new Set<CaseSlug>(completedSlugs);
  const completedLessonSet = new Set<string>(completedLessonSlugs);
  const statuses: Record<string, DevTreeStatus> = {};

  for (const node of DEV_TREE_NODES) {
    statuses[node.id] = node.status;
  }

  // Pass 0: lessons completed directly elevate linked nodes to at least "learning"
  for (const lesson of LESSONS) {
    if (!completedLessonSet.has(lesson.slug)) continue;
    for (const nodeId of lesson.devTreeNodeIds) {
      if (DEV_TREE_NODE_MAP[nodeId] && statuses[nodeId] === "planned") {
        statuses[nodeId] = "learning";
      }
    }
  }

  // Pass 1: direct linked nodes
  for (const [nodeId, slugs] of Object.entries(DEV_TREE_CASE_LINKS)) {
    if (!DEV_TREE_NODE_MAP[nodeId] || slugs.length === 0) continue;
    const solvedCount = slugs.filter((s) => completedSet.has(s)).length;
    if (solvedCount === slugs.length) {
      statuses[nodeId] = "mastered";
    } else if (solvedCount > 0) {
      statuses[nodeId] = "learning";
    }
  }

  // Pass 2: propagate progress upward to ancestors (bottom-up by level)
  for (const level of [2, 1, 0] as const) {
    for (const node of DEV_TREE_NODES) {
      if (node.level !== level) continue;
      const children = DEV_TREE_NODES.filter((c) => c.parentId === node.id);
      if (children.length === 0) continue;

      const anyMasteredOrLearning = children.some(
        (c) => statuses[c.id] === "mastered" || statuses[c.id] === "learning"
      );
      if (!anyMasteredOrLearning) continue;

      // Collect all linked cases under this branch
      const linkedChildren = children.filter(
        (c) =>
          (DEV_TREE_CASE_LINKS[c.id]?.length ?? 0) > 0 ||
          statuses[c.id] === "mastered" ||
          statuses[c.id] === "learning"
      );

      const allMastered =
        linkedChildren.length > 0 &&
        linkedChildren.every((c) => statuses[c.id] === "mastered");

      if (allMastered && level >= 2) {
        statuses[node.id] = "mastered";
      } else if (statuses[node.id] !== "mastered") {
        statuses[node.id] = "learning";
      }
    }
  }

  return statuses;
}

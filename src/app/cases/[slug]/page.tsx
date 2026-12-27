import { notFound } from "next/navigation";
import { CASE_CATALOG, getCaseScenario } from "@/data/cases";
import { SimulatorWorkspace } from "@/components/layout/SimulatorWorkspace";

export function generateStaticParams() {
  return CASE_CATALOG.filter((c) => c.availability === "active").map((c) => ({
    slug: c.slug,
  }));
}

export default async function CaseArenaPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const scenario = getCaseScenario(slug);

  if (!scenario) {
    notFound();
  }

  return <SimulatorWorkspace slug={scenario.slug} />;
}

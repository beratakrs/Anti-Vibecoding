import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteNavbar } from "@/components/layout/SiteNavbar";
import { LessonPlayer } from "@/components/learn/LessonPlayer";
import { getActiveLessons, getLessonBySlug } from "@/data/lessons";

interface LessonPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getActiveLessons().map((lesson) => ({ slug: lesson.slug }));
}

export async function generateMetadata({
  params,
}: LessonPageProps): Promise<Metadata> {
  const { slug } = await params;
  const lesson = getLessonBySlug(slug);
  if (!lesson) {
    return { title: "Ders Bulunamadı | Anti-Vibecoding" };
  }
  return {
    title: `${lesson.title} | Anti-Vibecoding Eğitimler`,
    description: lesson.subtitle,
  };
}

export default async function LessonDetailPage({ params }: LessonPageProps) {
  const { slug } = await params;
  const lesson = getLessonBySlug(slug);

  if (!lesson || lesson.availability !== "active") {
    notFound();
  }

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100">
      <SiteNavbar />
      <main>
        <LessonPlayer lesson={lesson} />
      </main>
    </div>
  );
}

import { notFound } from "next/navigation";
import { LessonRoom } from "@/components/pip/LessonRoom";
import { SiteNav } from "@/components/SiteNav";
import { findLesson, variantIndex } from "@/lib/pip/lessons";

type Props = {
  params: Promise<{ lesson: string }>;
  searchParams: Promise<{ challenge?: string | string[] }>;
};
export async function generateMetadata({ params }: Props) {
  const lesson = findLesson((await params).lesson);
  return {
    title: lesson
      ? lesson.title + " · Teach Pip | Skill Swapper"
      : "Lesson unavailable",
  };
}
export default async function Teach({ params, searchParams }: Props) {
  const lesson = findLesson((await params).lesson);
  if (!lesson) notFound();
  const variant = variantIndex(lesson, (await searchParams).challenge);
  return (
    <>
      <SiteNav />
      <LessonRoom key={lesson.id + variant} lesson={lesson} variant={variant} />
    </>
  );
}

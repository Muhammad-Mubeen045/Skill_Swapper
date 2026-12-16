import { SiteNav } from "@/components/SiteNav";
import { Footer } from "@/components/Footer";
import { SubjectLibrary } from "@/components/subjects/Library";
import { subjectName, type Params } from "@/lib/questions/types";

export const metadata = {
  title: "Subjects and practice | Skill Swapper",
  description:
    "Find a lesson by topic and study level, compare explanations or ask someone who knows the subject.",
};

export default async function Subjects({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const subject = subjectName((await searchParams).subject);
  return (
    <>
      <SiteNav />
      <main id="main-content">
        <SubjectLibrary
          key={subject ?? "all"}
          subject={subject === "Other" ? undefined : subject}
        />
      </main>
      <Footer />
    </>
  );
}

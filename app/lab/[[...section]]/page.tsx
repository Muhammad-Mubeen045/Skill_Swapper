import { notFound, redirect } from "next/navigation";
import { SiteNav } from "@/components/SiteNav";
import { Lab } from "@/components/lab/Lab";
import { labSession } from "@/lib/lab/server";
import { spaces } from "@/lib/lab/catalog";
import { findLesson } from "@/lib/pip/lessons";
import { accountConfig } from "@/lib/accounts/config";

export const metadata = {
  title: "Learning lab | Skill Swapper",
  robots: { index: false, follow: false },
};
export default async function LabPage({
  params,
  searchParams,
}: {
  params: Promise<{ section?: string[] }>;
  searchParams: Promise<{ topic?: string }>;
}) {
  const section = (await params).section ?? [];
  const space = spaces.find(([key]) => key === (section[0] ?? "home"))?.[0];
  if (!space || section.length > 1) notFound();
  const session = await labSession();
  if (!session)
    return (
      <>
        <SiteNav />
        <main id="main-content" className="shell">
          <h1>Local learning lab</h1>
          <p>
            Open the exact localhost address in SKILL_SWAPPER_ORIGIN. Shared
            features currently require the local server.
          </p>
        </main>
      </>
    );
  if (space === "review" && !session.member?.moderator)
    redirect("/takeoveradmin/");
  const data = session.store.snapshot(session.member, session.demo);
  // Review content is never included on ordinary screens.
  if (space !== "review") {
    data.queue = [];
    data.events = [];
  }
  const topic = findLesson((await searchParams).topic)?.id ?? "pizza";
  return (
    <>
      <SiteNav />
      <Lab
        key={space + topic}
        space={space}
        data={data}
        initial={topic}
        login={accountConfig() ? "/sign-in/" : "/pilot/"}
      />
    </>
  );
}

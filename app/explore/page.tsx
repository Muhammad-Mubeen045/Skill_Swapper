import Link from "next/link";
import { filters, type Params } from "@/lib/questions/types";
import { getFeed } from "@/lib/questions/server";
import { Byline, Frame, Pager, Search } from "@/components/questions/Common";
import s from "@/components/questions/board.module.css";
export const metadata = {
  title: "Explore tutors | Skill Swapper",
  description: "Read public answers from approved tutors.",
};
export default async function Explore({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const f = filters(await searchParams, "tutors");
  const data = await getFeed(f);
  const feed = data && data !== "forbidden" ? data : null;
  return (
    <Frame>
      <header className={s.head}>
        <div>
          <span className={s.kicker}>Explore tutors</span>
          <h1>
            See how tutors explain<span>.</span>
          </h1>
          <p>
            Read public answers from approved tutors. Search by topic or
            subject.
          </p>
        </div>
        <Link className={s.primary} href="/questions/ask/">
          Ask a question →
        </Link>
      </header>
      <div className={s.grid}>
        <div className={s.main}>
          <Search filter={f} key={f.term + f.discipline} />
          {(f.term || f.discipline) && (
            <Link className={s.link} href="/explore/">
              Clear filters
            </Link>
          )}
          {feed?.items.map((post) => (
            <article className={s.panel} key={post.id}>
              <div className={s.between}>
                <Byline post={post} />
                <span className={s.tag}>{post.subject}</span>
              </div>
              <h2>{post.question}</h2>
              <p className={s.summary}>{post.body}</p>
              <Link
                className={s.link}
                href={"/questions/" + post.parent + "/#post-" + post.id}
              >
                Read discussion →
              </Link>
            </article>
          ))}
          {!feed?.items.length && (
            <section className={s.empty}>
              <h2>
                {!feed
                  ? "Tutor answers are temporarily unavailable."
                  : f.term || f.discipline
                    ? "No tutor answers match this search."
                    : "No published tutor answers yet."}
              </h2>
              <p>
                Try three ways of explaining the same idea, from a visual
                example to Roman Urdu.
              </p>
              <Link className={s.link} href="/lab/match/">
                Compare explanations →
              </Link>
            </section>
          )}
          {feed && <Pager filter={f} more={feed.more} />}
        </div>
        <aside className={s.rail}>
          <div className={s.invite}>
            <h2>Preparing for a lesson?</h2>
            <p>Outline your goal, time and budget in a private draft.</p>
            <Link
              className={s.link}
              href={
                "/request/" + (f.discipline ? "?subject=" + f.discipline : "")
              }
            >
              Draft a request →
            </Link>
          </div>
          <div className={s.guidance}>
            <h3>Teach on Skill Swapper</h3>
            <p>
              Approved tutors can share answers, lead practice and build
              lessons.
            </p>
            <Link className={s.link} href="/lab/studio/">
              Teacher Studio →
            </Link>
          </div>
        </aside>
      </div>
    </Frame>
  );
}

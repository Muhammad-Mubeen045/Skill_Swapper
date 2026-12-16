import Link from "next/link";
import {
  filters,
  sorts,
  link,
  type Params,
  type Mode,
} from "@/lib/questions/types";
import { getFeed, signInPath } from "@/lib/questions/server";
import {
  Byline,
  SubjectTag,
  Frame,
  Pager,
  Search,
  Unavailable,
  ChallengeAside,
} from "@/components/questions/Common";
import { Vote, Manage } from "@/components/questions/Interact";
import s from "@/components/questions/board.module.css";

export const metadata = {
  title: "Community questions | Skill Swapper",
  description:
    "Ask a question, test a prediction or share an explanation with students and teachers.",
};
export default async function Questions({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const f = filters(await searchParams);
  const data = await getFeed(f);
  if (typeof data === "string" && !(data === "forbidden" && f.mode === "mine"))
    return <Unavailable reason={data} />;
  if (data === "forbidden")
    return (
      <Frame>
        <h1>My posts</h1>
        <Link className={s.primary} href={signInPath()}>
          Sign in to see your posts
        </Link>
      </Frame>
    );
  const mine = f.mode === "mine";
  const login = data.signed ? null : signInPath();
  const ask =
    "/questions/ask/" + (f.discipline ? "?subject=" + f.discipline : "");
  return (
    <Frame>
      <header className={s.head}>
        <div>
          <span className={s.kicker}>Community</span>
          <h1>
            Questions<span>.</span>
          </h1>
          <p>
            Ask for help, challenge an assumption or share a better explanation.
          </p>
        </div>
        <Link className={s.primary} href={ask}>
          <span aria-hidden="true">＋</span> Ask a question
        </Link>
      </header>
      <div className={s.grid}>
        <div className={s.main}>
          <Search filter={f} key={JSON.stringify([f.term, f.discipline])} />
          <nav className={s.tabs} aria-label="Question feeds">
            {Object.entries(sorts).map(
              ([key, label]) =>
                (key !== "mine" || data.signed) && (
                  <Link
                    key={key}
                    aria-current={key === f.mode ? "page" : undefined}
                    href={link({ ...f, mode: key as Mode, page: 1 })}
                  >
                    {label}
                  </Link>
                ),
            )}
          </nav>
          {(f.term || f.discipline) && (
            <div className={s.filters}>
              <span>
                {[f.term ? "“" + f.term + "”" : "", f.discipline]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
              <Link
                href={link({ ...f, term: "", discipline: "", page: 1 })}
                className={s.link}
              >
                Clear filters
              </Link>
            </div>
          )}
          {data.reviewer && (
            <Link className={s.link} href="/takeoveradmin/questions/">
              Review submissions and reports →
            </Link>
          )}
          <div className={s.list}>
            {data.items.map((post) => {
              const href =
                "/questions/" +
                (post.parent ?? post.id) +
                "/" +
                (post.parent && post.state === "published"
                  ? "#post-" + post.id
                  : "");
              return (
                <article key={post.id} className={s.entry}>
                  <div className={s.row}>
                    <SubjectTag value={post.subject} />
                    {post.style === "challenge" && (
                      <span className={s.challenge}>Open challenge</span>
                    )}
                    {post.parent && <strong>Answer</strong>}
                    {mine && (
                      <span className={s.state}>
                        {post.state === "pending" ? "In review" : post.state}
                      </span>
                    )}
                  </div>
                  <h2>
                    {post.state === "published" || post.parent ? (
                      <Link href={href}>{post.question || post.title}</Link>
                    ) : (
                      post.title
                    )}
                  </h2>
                  <p className={s.summary}>{post.body}</p>
                  <Byline post={post} />
                  <div className={s.tools}>
                    {post.state === "published" && (
                      <>
                        <Vote post={post} login={login} />
                        <Link href={href} className={s.reply}>
                          {post.parent
                            ? "View discussion"
                            : post.answers === 0
                              ? "Be first to answer"
                              : post.answers === 1
                                ? "1 answer"
                                : post.answers + " answers"}{" "}
                          →
                        </Link>
                      </>
                    )}
                    {mine && post.state === "pending" && (
                      <span className={s.hold}>
                        Only you and the review team can see this{" "}
                        {post.parent ? "answer" : "question"}.
                      </span>
                    )}
                    {mine && <Manage post={post} />}
                  </div>
                </article>
              );
            })}
            {!data.items.length && (
              <section className={s.empty}>
                <h2>
                  {mine && !f.term && !f.discipline
                    ? "Your posts will appear here."
                    : "No matching questions yet."}
                </h2>
                <p>
                  {mine
                    ? "Track review decisions on questions and answers you submit."
                    : "Try another topic or start a discussion."}
                </p>
                <Link href={ask} className={s.link}>
                  Ask a question →
                </Link>
              </section>
            )}
          </div>
          <Pager filter={f} more={data.more} />
        </div>
        <ChallengeAside filter={f} />
      </div>
    </Frame>
  );
}

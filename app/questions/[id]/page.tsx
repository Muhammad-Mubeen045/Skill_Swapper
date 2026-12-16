import { notFound } from "next/navigation";
import Link from "next/link";
import { filters, type Params } from "@/lib/questions/types";
import { getFeed, signInPath } from "@/lib/questions/server";
import {
  Byline,
  SubjectTag,
  Frame,
  Pager,
  Unavailable,
} from "@/components/questions/Common";
import {
  Vote,
  Manage,
  Prediction,
  Composer,
  Share,
} from "@/components/questions/Interact";
import s from "@/components/questions/board.module.css";

export const metadata = {
  title: "Discussion | Skill Swapper",
  robots: { index: false, follow: true },
};
export default async function Discussion({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Params>;
}) {
  const { id } = await params;
  if (!/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id)) notFound();
  const f = {
    ...filters({ page: (await searchParams).page }, "discussion"),
    thread: id,
  };
  const data = await getFeed(f);
  if (typeof data === "string") return <Unavailable reason={data} />;
  const post = data.thread;
  if (!post) notFound();
  const login = data.signed ? null : signInPath();
  return (
    <Frame>
      <div className={s.thread}>
        <div className={s.between}>
          <Link className={s.link} href="/questions/">
            ← Questions
          </Link>
          <Share id={id} />
        </div>
        <article className={s.panel}>
          <div className={s.row}>
            <SubjectTag value={post.subject} />
            {post.style === "challenge" && (
              <span className={s.challenge}>Open challenge</span>
            )}
          </div>
          <h1>{post.title}</h1>
          <Byline post={post} />
          <p className={s.body} dir="auto">
            {post.body}
          </p>
          {post.style === "challenge" && (
            <Prediction post={post} login={login} />
          )}
          <div className={s.tools}>
            <Vote post={post} login={login} />
            <a className={s.reply} href="#answer">
              Write an answer ↓
            </a>
            {data.signed && <Manage post={post} admin={data.reviewer} />}
          </div>
        </article>
        <h2 className={s.count}>
          {post.answers === 1 ? "1 answer" : post.answers + " answers"}
        </h2>
        {!post.answers && (
          <p>Have an explanation or a counterexample? Start the discussion.</p>
        )}
        {data.items.map((a) => (
          <article
            key={a.id}
            className={s.panel}
            data-accepted={a.chosen}
            id={"post-" + a.id}
          >
            <div className={s.between}>
              <Byline post={a} />
              <span className={s.tag}>{a.style}</span>
            </div>
            {a.chosen && (
              <strong className={s.accepted}>✓ Accepted by the asker</strong>
            )}
            <p className={s.body} dir="auto">
              {a.body}
            </p>
            <div className={s.tools}>
              <Vote post={a} login={login} />
              {data.signed && (
                <Manage post={a} admin={data.reviewer} canChoose={post.mine} />
              )}
            </div>
          </article>
        ))}
        <Pager filter={f} more={data.more} />
        <Composer
          signIn={signInPath()}
          key={post.id}
          parent={post.id}
          login={login}
        />
      </div>
    </Frame>
  );
}

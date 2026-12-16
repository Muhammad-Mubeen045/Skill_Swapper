import { redirect } from "next/navigation";
import Link from "next/link";
import { filters, type Params } from "@/lib/questions/types";
import { getFeed } from "@/lib/questions/server";
import {
  Byline,
  Frame,
  Pager,
  Unavailable,
} from "@/components/questions/Common";
import { Manage } from "@/components/questions/Interact";
import s from "@/components/questions/board.module.css";
export const metadata = {
  title: "Question review | Skill Swapper",
  robots: { index: false, follow: false },
};
export default async function Review({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const f = filters({ page: (await searchParams).page }, "review");
  const data = await getFeed(f);
  if (typeof data === "string" && data !== "forbidden")
    return <Unavailable reason={data} />;
  if (data === "forbidden" || !data.reviewer) redirect("/takeoveradmin/");
  return (
    <Frame>
      <div className={s.thread}>
        <Link href="/takeoveradmin/" className={s.link}>
          ← Admin dashboard
        </Link>
        <h1>Question review</h1>
        <p>
          Check the reasoning, personal details, safety and relevance. Resolve
          reported content first. Your own posts are assigned to other
          reviewers.
        </p>
        {!data.items.length && <h2>All caught up</h2>}
        {data.items.map((p) => (
          <article className={s.panel} key={p.id}>
            <div className={s.row}>
              <span className={s.tag}>
                {p.subject} · {p.style}
              </span>
              {p.flags?.length ? (
                <strong className={s.error}>
                  {p.flags.length} reported · {[...new Set(p.flags)].join(", ")}
                </strong>
              ) : (
                <small>Pending</small>
              )}
            </div>
            <h2>
              {p.parent ? (
                <Link className={s.link} href={"/questions/" + p.parent + "/"}>
                  In reply to “{p.question}”
                </Link>
              ) : (
                p.title
              )}
            </h2>
            <Byline post={p} />
            <p className={s.body} dir="auto">
              {p.body}
            </p>
            {p.a && (
              <p>
                A · {p.a}
                <br />B · {p.b}
              </p>
            )}
            <Manage post={p} admin review />
            <small>Reference {p.id.slice(0, 8)}</small>
          </article>
        ))}
        <Pager filter={f} more={data.more} />
        {!!data.history?.length && (
          <section className={s.panel}>
            <h2>Recent decisions</h2>
            {data.history.map((item, i) => (
              <p key={i}>
                {new Date(item.at_time)
                  .toISOString()
                  .slice(0, 16)
                  .replace("T", " ")}{" "}
                UTC · {item.decision} · {item.item.slice(0, 8)}
              </p>
            ))}
          </section>
        )}
      </div>
    </Frame>
  );
}

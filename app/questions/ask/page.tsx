import Link from "next/link";
import { filters, type Params } from "@/lib/questions/types";
import { getFeed, signInPath } from "@/lib/questions/server";
import { Frame, Unavailable } from "@/components/questions/Common";
import { Composer } from "@/components/questions/Interact";
import s from "@/components/questions/board.module.css";
export const metadata = {
  title: "Ask a question | Skill Swapper",
  robots: { index: false },
};
export default async function Ask({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const params = await searchParams;
  const data = await getFeed(filters({}));
  if (!data || data === "forbidden") return <Unavailable />;
  return (
    <Frame>
      <div className={s.thread}>
        <Link className={s.link} href="/questions/">
          ← Questions
        </Link>
        <h1>
          Ask the community<span>.</span>
        </h1>
        <Composer
          challenge={params.type === "challenge"}
          subject={filters(params).discipline}
          login={data.signed ? null : signInPath()}
        />
      </div>
    </Frame>
  );
}

import Link from "next/link";
import { filters, type Params } from "@/lib/questions/types";
import { composerLogin, signInPath } from "@/lib/questions/server";
import { Frame } from "@/components/questions/Common";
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
  const login = await composerLogin();
  const subject = filters(params).discipline;
  return (
    <Frame>
      <div className={s.thread}>
        <Link
          className={s.link}
          href={subject ? "/questions/?subject=" + subject : "/questions/"}
        >
          ← Questions
        </Link>
        <h1>
          Ask the community<span>.</span>
        </h1>
        <Composer
          signIn={signInPath()}
          challenge={params.type === "challenge"}
          key={subject + String(params.type)}
          subject={subject}
          login={login}
        />
      </div>
    </Frame>
  );
}

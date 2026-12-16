import Link from "next/link";
import { Suspense } from "react";
import { SiteNav } from "@/components/SiteNav";
import { Footer } from "@/components/Footer";
import { HomeLessons } from "@/components/pip/HomeLessons";
import { getFeed } from "@/lib/questions/server";
import { filters } from "@/lib/questions/types";

async function Recent() {
  const feed = await getFeed(filters({}));
  if (!feed || feed === "forbidden" || !feed.items.length) return null;
  return (
    <section className="recent-questions" id="questions">
      <div className="recent-title">
        <h2>
          In the community<span>.</span>
        </h2>
        <Link href="/questions/">All questions →</Link>
      </div>
      <div className="recent-grid">
        {feed.items.slice(0, 3).map((post) => (
          <Link href={"/questions/" + post.id + "/"} key={post.id}>
            <span>
              {post.subject} {post.style === "challenge" && " · Challenge"}
            </span>
            <h3>{post.title}</h3>
            <small>
              {post.answers === 0
                ? "Be first to answer"
                : post.answers === 1
                  ? "1 answer"
                  : post.answers + " answers"}{" "}
              →
            </small>
          </Link>
        ))}
      </div>
    </section>
  );
}
export default function Home() {
  return (
    <>
      <SiteNav />
      <main id="main-content">
        <HomeLessons>
          <Suspense fallback={null}>
            <Recent />
          </Suspense>
        </HomeLessons>
      </main>
      <Footer />
    </>
  );
}

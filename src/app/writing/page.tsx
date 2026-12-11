import type { Metadata } from "next";
import Link from "next/link";
import { Query, RowCount } from "@/components/Query";
import { posts } from "@/data/posts";

export const metadata: Metadata = {
  title: "Writing",
};

export default function WritingPage() {
  const sorted = [...posts].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <section className="pt-8 pb-8 sm:pt-14">
      <Query sql="select * from writing;" table="writing" cursor />
      <h1 className="mt-4 text-3xl font-semibold tracking-tight">Writing</h1>
      <p className="mt-2 text-muted">
        Notes on building LLM products (evals, extraction, agents) and on what the data from my app
        turns up.
      </p>
      <ul className="mt-12 space-y-8">
        {sorted.map((post) => (
          <li key={post.href}>
            <Link href={post.href} className="group block">
              <span className="font-mono text-xs tabular-nums text-faint">{post.date}</span>
              <span className="mt-1 block font-medium underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-accent">
                {post.title}
              </span>
              <span className="mt-1 block text-sm leading-relaxed text-muted">{post.summary}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-12">
        <RowCount count={sorted.length} />
      </div>
    </section>
  );
}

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
    <section className="py-10 sm:py-12">
      <Query sql="select * from writing order by date desc;" cursor />
      <h1 className="mt-6 text-3xl font-semibold tracking-tight sm:text-4xl">Writing</h1>
      <p className="mt-3 text-muted">
        Notes on building LLM products (evals, extraction, agents) and on what the data from my app
        turns up.
      </p>
      {sorted.length === 0 ? (
        <p className="mt-8 font-mono text-sm text-faint">(0 rows)</p>
      ) : (
        <>
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {sorted.map((post) => (
              <li key={post.href}>
                <Link
                  href={post.href}
                  className="group -mx-3 grid gap-1 rounded-md px-3 py-5 transition-colors hover:bg-surface sm:grid-cols-[6.5rem_1fr] sm:gap-6"
                >
                  <span className="font-mono text-xs tabular-nums text-faint sm:pt-1">{post.date}</span>
                  <span>
                    <span className="font-medium group-hover:text-accent">{post.title}</span>
                    <span className="mt-1 block text-sm text-muted">{post.summary}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <RowCount count={sorted.length} />
        </>
      )}
    </section>
  );
}

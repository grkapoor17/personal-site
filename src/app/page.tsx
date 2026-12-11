import Link from "next/link";
import { ProjectTable } from "@/components/ProjectTable";
import { Query, RowCount } from "@/components/Query";
import { projects } from "@/data/projects";
import { posts } from "@/data/posts";
import { site } from "@/data/site";

const RECENT_POSTS = 3;

export default function Home() {
  const featured = projects.filter((project) => project.featured);
  const recent = [...posts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, RECENT_POSTS);

  return (
    <>
      <section className="pt-10 pb-16 sm:pt-16 sm:pb-20">
        <p className="font-mono text-xs text-faint">data &amp; ai engineer · new york</p>
        <h1 className="mt-4 max-w-2xl text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">
          I build data systems and the AI that runs on them.
        </h1>
        <div className="mt-8 max-w-2xl space-y-4 leading-relaxed text-muted">
          <p>
            I&apos;m a data engineer at Trajektory in New York. I build the TV-viewership and social
            data pipelines (Snowflake, dbt, BigQuery) that pro sports teams use to value their
            sponsorships, including a 200 TB warehouse migration.
          </p>
          <p>
            On top of that data, I build with LLMs: an MCP server that gives AI agents safe access to a
            warehouse&apos;s semantic layer, a benchmark of 10 receipt-extraction pipelines, and{" "}
            <a href={site.links.splitnshare} className="text-foreground underline decoration-line underline-offset-4 hover:decoration-accent">
              SplitNShare
            </a>
            , an AI receipt-splitting iOS app I built and shipped solo (~1,000 downloads, 5.0★). I
            studied Computer Science and Data Science at UChicago.
          </p>
        </div>
        <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 font-mono text-sm">
          <a href={site.links.github} target="_blank" rel="noopener noreferrer" className="text-foreground hover:text-accent">
            github ↗
          </a>
          <a href={site.links.linkedin} target="_blank" rel="noopener noreferrer" className="text-foreground hover:text-accent">
            linkedin ↗
          </a>
          <a href={`mailto:${site.email}`} className="text-foreground hover:text-accent">
            email
          </a>
        </div>
      </section>

      <section className="pb-16">
        <Query sql="select * from projects order by impact desc;" cursor />
        <ProjectTable projects={featured} />
        <div className="flex items-baseline justify-between">
          <RowCount count={featured.length} />
          <Link href="/projects" className="mt-3 font-mono text-xs text-muted hover:text-accent">
            details →
          </Link>
        </div>
      </section>

      <section className="pb-8">
        <Query sql={`select date, title from writing order by date desc limit ${RECENT_POSTS};`} />
        <ul className="mt-5 divide-y divide-line border-y border-line">
          {recent.map((post) => (
            <li key={post.href}>
              <Link
                href={post.href}
                className="group -mx-3 grid gap-1 rounded-md px-3 py-4 transition-colors hover:bg-surface sm:grid-cols-[6.5rem_1fr] sm:gap-6"
              >
                <span className="font-mono text-xs tabular-nums text-faint sm:pt-1">{post.date}</span>
                <span className="font-medium group-hover:text-accent">{post.title}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="flex items-baseline justify-between">
          <RowCount count={recent.length} />
          <Link href="/writing" className="mt-3 font-mono text-xs text-muted hover:text-accent">
            all writing →
          </Link>
        </div>
      </section>
    </>
  );
}

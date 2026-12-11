import Link from "next/link";
import { ProjectTable } from "@/components/ProjectTable";
import { Query, RowCount } from "@/components/Query";
import { projects } from "@/data/projects";
import { posts } from "@/data/posts";
import { site } from "@/data/site";

const RECENT_POSTS = 3;

const inlineLink =
  "text-foreground underline decoration-line underline-offset-4 transition-colors hover:decoration-accent";

export default function Home() {
  const featured = projects.filter((project) => project.featured);
  const recent = [...posts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, RECENT_POSTS);

  return (
    <>
      <section className="pt-8 pb-20 sm:pt-14">
        <h1 className="text-[2.1rem] font-semibold leading-[1.12] tracking-tight sm:text-[2.6rem]">
          I build data systems and the AI that runs on them.
        </h1>
        <div className="mt-7 space-y-4 leading-relaxed text-muted">
          <p>
            I&apos;m a data engineer at Trajektory in New York. I build the TV-viewership and social
            data pipelines (Snowflake, dbt, BigQuery) that pro sports teams use to value their
            sponsorships, including a 200 TB warehouse migration.
          </p>
          <p>
            On top of that data, I build with LLMs: an MCP server that gives AI agents safe access to a
            warehouse&apos;s semantic layer, a benchmark of 10 receipt-extraction pipelines, and{" "}
            <a href={site.links.splitnshare} className={inlineLink}>
              SplitNShare
            </a>
            , an AI receipt-splitting iOS app I built and shipped solo (~1,000 downloads, 5.0★). I
            studied Computer Science and Data Science at UChicago.
          </p>
        </div>
        <div className="mt-7 flex gap-5 text-sm">
          <a href={site.links.github} target="_blank" rel="noopener noreferrer" className={inlineLink}>
            GitHub
          </a>
          <a href={site.links.linkedin} target="_blank" rel="noopener noreferrer" className={inlineLink}>
            LinkedIn
          </a>
          <a href={`mailto:${site.email}`} className={inlineLink}>
            Email
          </a>
        </div>
      </section>

      <section className="pb-20">
        <Query sql="select * from projects;" table="projects" cursor />
        <ProjectTable projects={featured} />
        <div className="mt-6 flex items-baseline justify-between">
          <RowCount count={featured.length} />
          <Link href="/projects" className="text-sm text-muted transition-colors hover:text-foreground">
            All details →
          </Link>
        </div>
      </section>

      <section className="pb-8">
        <Query sql={`select * from writing limit ${RECENT_POSTS};`} table="writing" />
        <ul className="mt-6 space-y-4">
          {recent.map((post) => (
            <li key={post.href}>
              <Link href={post.href} className="group flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-6">
                <span className="shrink-0 font-mono text-xs tabular-nums text-faint sm:w-24">{post.date}</span>
                <span className="underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-accent">
                  {post.title}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex items-baseline justify-between">
          <RowCount count={recent.length} />
          <Link href="/writing" className="text-sm text-muted transition-colors hover:text-foreground">
            All writing →
          </Link>
        </div>
      </section>
    </>
  );
}

import Link from "next/link";
import { Console, type ConsoleQuery } from "@/components/Console";
import { Pipeline } from "@/components/pipeline/Pipeline";
import { projects } from "@/data/projects";
import { posts } from "@/data/posts";
import { site } from "@/data/site";

const inlineLink = "text-foreground underline decoration-line underline-offset-4 transition-colors hover:decoration-accent";

const queries: ConsoleQuery[] = [
  {
    label: "projects",
    sql: "select name, key_metric from projects;",
    result: {
      columns: ["name", "key_metric"],
      rows: projects
        .filter((p) => p.featured)
        .map((p) => [{ text: p.name, href: `/projects#${p.slug}` }, { text: p.stat ?? "" }]),
    },
  },
  {
    label: "writing",
    sql: "select date, title from writing order by date desc;",
    result: {
      columns: ["date", "title"],
      rows: [...posts]
        .sort((a, b) => b.date.localeCompare(a.date))
        .map((p) => [{ text: p.date }, { text: p.title, href: p.href }]),
    },
  },
  {
    label: "experience",
    sql: "select role, org, period from experience;",
    result: {
      columns: ["role", "org", "period"],
      rows: [
        [{ text: "Data Engineer" }, { text: "Trajektory" }, { text: "2024–now" }],
        [{ text: "Captain" }, { text: "NY Fanaticos", href: "https://nyfanaticos.com" }, { text: "now" }],
        [{ text: "CS + Data Science" }, { text: "UChicago" }, { text: "class of 2024" }],
      ],
    },
  },
  {
    label: "contact",
    sql: "select channel, handle from contact;",
    result: {
      columns: ["channel", "handle"],
      rows: [
        [{ text: "email" }, { text: site.email, href: `mailto:${site.email}` }],
        [{ text: "github" }, { text: "grkapoor17", href: site.links.github }],
        [{ text: "linkedin" }, { text: "gautam-kapoor", href: site.links.linkedin }],
      ],
    },
  },
];

export default function Home() {
  return (
    <>
      <section className="pt-8 pb-10 sm:pt-16">
        <h1 className="text-[2.1rem] font-semibold leading-[1.12] tracking-tight sm:text-5xl">
          I build data systems and the AI that runs on them.
        </h1>
        <p className="mt-6 leading-relaxed text-muted">
          Data engineer at Trajektory in New York, building with LLMs on the side. CS and Data
          Science at UChicago. Find me on{" "}
          <a href={site.links.github} target="_blank" rel="noopener noreferrer" className={inlineLink}>
            GitHub
          </a>
          ,{" "}
          <a href={site.links.linkedin} target="_blank" rel="noopener noreferrer" className={inlineLink}>
            LinkedIn
          </a>{" "}
          or{" "}
          <a href={`mailto:${site.email}`} className={inlineLink}>
            email
          </a>
          .
        </p>
        <p className="mt-10 font-mono text-xs text-faint">
          ↓ scroll to run the pipeline
        </p>
      </section>

      {/* Breaks out of the 2xl text column to a wider two-column layout. */}
      <section
        aria-label="How I work: a data pipeline in five stages"
        style={{
          width: "min(64rem, calc(100vw - 2.5rem))",
          marginLeft: "calc(50% - min(32rem, calc(50vw - 1.25rem)))",
        }}
      >
        <Pipeline />
      </section>

      <section className="pt-6 pb-8">
        <p className="font-mono text-xs text-faint">
          <span className="text-accent">06</span> console
        </p>
        <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-[1.7rem]">Query it yourself.</h2>
        <p className="mt-3 leading-relaxed text-muted">
          Everything else, as tables. Click a query.
        </p>
        <div className="mt-6">
          <Console queries={queries} />
        </div>
        <div className="mt-5 flex gap-5 text-sm">
          <Link href="/projects" className={inlineLink}>
            All projects
          </Link>
          <Link href="/writing" className={inlineLink}>
            All writing
          </Link>
        </div>
      </section>
    </>
  );
}

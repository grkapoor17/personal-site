import Image from "next/image";
import { Console, type Preset } from "@/components/console/Console";
import { buildTables } from "@/components/console/tables";
import { posts } from "@/data/posts";
import { projects } from "@/data/projects";
import { site } from "@/data/site";
import { getMatchday } from "@/lib/matchday";

const presets: Preset[] = [
  { label: "Projects", table: "projects", sql: "select name, summary, key_metric from projects;" },
  { label: "Experience", table: "experience", sql: "select role, org, period, what from experience;" },
  { label: "Stack", table: "stack", sql: "select * from stack;" },
  { label: "Writing", table: "writing", sql: "select date, title, summary from writing;" },
  { label: "Contact", table: "contact", sql: "select * from contact;" },
];

export default async function Home() {
  // Cached for hours (see lib/matchday); feeds the console's liverpool / nyfanaticos tables.
  const { liverpool, fanaticos } = await getMatchday();
  const tables = buildTables({ projects, posts, liverpool, fanaticos });

  return (
    <>
      <section className="pt-8 pb-12 sm:pt-14">
        <Image
          src="/gautam-kapoor.jpg"
          alt="Gautam Kapoor"
          width={80}
          height={80}
          priority
          className="mb-6 size-18 rounded-full object-cover ring-1 ring-line sm:size-20"
        />
        <h1 className="font-serif text-4xl leading-[1.1] tracking-tight sm:text-5xl">
          Hi, I&apos;m Gautam. I build data systems and the AI that runs on them.
        </h1>
        <div className="mt-6 max-w-2xl space-y-4 text-lg leading-relaxed text-muted">
          <p>
            I&apos;m a data engineer at Trajektory in New York. Pro sports teams use my pipelines to work out what
            their TV broadcasts and social posts are worth to sponsors, and I owned our 200 TB warehouse migration.
          </p>
          <p>
            On the side I build with LLMs, most visibly{" "}
            <a href={site.links.splitnshare} className="text-accent underline-offset-2 hover:underline">
              SplitNShare
            </a>
            , an AI receipt-splitting iOS app I shipped solo (~1,000 downloads, 5.0★).
          </p>
        </div>
      </section>

      <section aria-label="My work" className="pb-8">
        <Console tables={tables} presets={presets} />
        <p className="mt-3 text-sm text-faint">
          Under the hood each tab is a SQL query, and you can type your own in the <span className="font-mono text-xs">gautam=#</span> line.
        </p>
      </section>
    </>
  );
}

import Image from "next/image";
import { DotField } from "@/components/DotField";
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
      {/* Screen 1: who I am. Fills the first screen (minus the navbar); dots run edge to edge behind it. */}
      <section className="relative isolate flex min-h-[calc(100svh-5.5rem)] flex-col justify-center pb-24">
        <DotField className="pointer-events-none absolute top-[-5.5rem] left-1/2 h-[calc(100%+5.5rem)] -z-10 w-screen -translate-x-1/2 [mask-image:radial-gradient(ellipse_70%_75%_at_78%_38%,black_20%,transparent_75%)] max-sm:[mask-image:linear-gradient(to_bottom,black,transparent_60%)]" />
        <Image
          src="/gautam-kapoor.jpg"
          alt="Gautam Kapoor"
          width={144}
          height={144}
          priority
          className="mb-8 size-28 rounded-full object-cover shadow-lg ring-4 ring-background sm:size-36"
        />
        <h1 className="font-serif text-[2.6rem] leading-[1.05] tracking-tight sm:text-6xl">
          Hi, I&apos;m Gautam. I build data systems and the AI that runs on them.
        </h1>
        <div className="mt-7 max-w-2xl space-y-4 text-lg leading-relaxed text-muted">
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
        <a
          href="#work"
          className="group absolute bottom-8 left-0 inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-foreground"
        >
          See my work
          <span aria-hidden className="motion-safe:animate-bounce">
            ↓
          </span>
        </a>
      </section>

      {/* Screen 2: the console, wider than the text column and nearly as tall as the screen. */}
      <section
        id="work"
        aria-label="My work"
        className="relative left-1/2 flex w-[min(64rem,calc(100vw-2rem))] -translate-x-1/2 flex-col justify-center scroll-mt-0 py-6 sm:min-h-svh"
      >
        <Console tables={tables} presets={presets} />
        <p className="mt-3 text-sm text-faint">
          Each section is a SQL query under the hood. Type your own in the <span className="font-console text-xs">gautam=#</span> line.
        </p>
      </section>
    </>
  );
}

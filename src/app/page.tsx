import type { Metadata } from "next";
import Image from "next/image";
import { DotField } from "@/components/DotField";
import { Console, type Preset } from "@/components/console/Console";
import { buildTables } from "@/components/console/tables";
import { posts } from "@/data/posts";
import { projects } from "@/data/projects";
import { site } from "@/data/site";
import { getMatchday } from "@/lib/matchday";

// Link previews (LinkedIn, iMessage, Slack, X). The image is app/opengraph-image.png, a capture of the console.
export const metadata: Metadata = {
  openGraph: {
    type: "website",
    url: "/",
    siteName: site.name,
    title: `${site.name} | ${site.title}`,
    description: "My site is a read-only SQL console. Click through my experience, projects and writing, or write your own query.",
  },
  twitter: { card: "summary_large_image" },
};

const presets: Preset[] = [
  { label: "Experience", table: "experience", sql: "select role, org, period, what from experience;" },
  { label: "Projects", table: "projects", sql: "select name, summary, key_metric from projects;" },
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
      <section className="relative isolate flex min-h-[calc(100svh-5.5rem)] flex-col pb-6">
        <DotField className="pointer-events-none absolute top-[-5.5rem] left-1/2 h-[calc(100%+5.5rem)] -z-10 w-screen -translate-x-1/2 [mask-image:radial-gradient(ellipse_70%_75%_at_78%_38%,black_20%,transparent_75%)] max-sm:[mask-image:linear-gradient(to_bottom,black,transparent_60%)]" />
        <div className="my-auto pt-2">
          <Image
            src="/gautam-kapoor.jpg"
            alt="Gautam Kapoor"
            width={144}
            height={144}
            priority
            className="mb-8 size-28 rounded-full object-cover shadow-lg ring-4 ring-background sm:size-36 short:mb-5 short:size-20 sm:short:size-28 tiny:mb-4 tiny:size-16"
          />
          <h1 className="font-serif text-[2.6rem] leading-[1.05] tracking-tight sm:text-6xl short:text-[2.25rem] sm:short:text-5xl tiny:text-[2rem]">
            Hi, I&apos;m Gautam. I build data systems and the AI that runs on them.
          </h1>
          <div className="mt-7 max-w-2xl space-y-4 text-lg leading-relaxed text-muted short:mt-5 short:space-y-3 short:text-base">
            <p>
              I&apos;m a data engineer at{" "}
              <a href={site.links.trajektory} className="text-accent underline-offset-2 hover:underline">
                Trajektory
              </a>{" "}
              in New York. Pro sports teams use my pipelines to work out what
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
        </div>
        {/* In the flow (not pinned to the bottom) so a tall intro can't push it off the first screen. */}
        <a
          href="#work"
          className="group mt-8 inline-flex items-center gap-2 self-start text-sm text-muted transition-colors hover:text-foreground short:mt-5"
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

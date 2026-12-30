import type { Metadata } from "next";
import Image from "next/image";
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

// Links in the intro: amber underline, so they read as links on the slate page.
const inlineLink =
  "text-foreground underline decoration-accent decoration-2 underline-offset-4 transition-colors hover:text-accent";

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
    // .floodlight re-themes the whole document while the homepage is mounted (see globals.css).
    <div className="floodlight">
      {/* Screen 1: who I am. As wide as the console below it, so the headline can run big. */}
      <section className="relative left-1/2 w-[min(64rem,calc(100vw-2rem))] -translate-x-1/2 pt-8 pb-6 sm:pt-14 short:pt-4">
        <h1 className="font-serif text-[3.5rem] leading-[0.92] font-extrabold text-foreground sm:text-[6rem] lg:text-[7.25rem] short:text-[3rem] sm:short:text-[5rem] tiny:text-[2.6rem]">
          Hi, I&apos;m Gautam. I build data systems and the AI that runs on them.
        </h1>
        <div className="mt-10 grid gap-6 text-[17px] leading-relaxed text-muted sm:grid-cols-[8rem_minmax(0,1fr)_minmax(0,1fr)] sm:gap-10 short:mt-6 short:text-base">
          <Image
            src="/gautam-kapoor.jpg"
            alt="Gautam Kapoor"
            width={128}
            height={128}
            priority
            className="size-24 rounded object-cover sm:size-32 short:size-20 sm:short:size-24"
          />
          <p>
            I&apos;m a data engineer at{" "}
            <a href={site.links.trajektory} className={inlineLink}>
              Trajektory
            </a>{" "}
            in New York. Pro sports teams use my pipelines to work out what their TV broadcasts and social posts are
            worth to sponsors, and I owned our 200 TB warehouse migration.
          </p>
          <p>
            On the side I build with LLMs, most visibly{" "}
            <a href={site.links.splitnshare} className={inlineLink}>
              SplitNShare
            </a>
            , an AI receipt-splitting iOS app I shipped solo (1,200+ downloads, 5.0★).
          </p>
        </div>
        <a
          href="#work"
          className="mt-10 inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-accent short:mt-6"
        >
          See my work
          <span aria-hidden className="motion-safe:animate-bounce">
            ↓
          </span>
        </a>
      </section>

      {/* Screen 2: the console, nearly as tall as the screen. */}
      <section
        id="work"
        aria-label="My work"
        className="relative left-1/2 flex w-[min(64rem,calc(100vw-2rem))] -translate-x-1/2 flex-col justify-center scroll-mt-0 py-6 sm:min-h-svh"
      >
        <Console tables={tables} presets={presets} />
        <p className="mt-3 text-sm text-faint">
          Each tab is a saved SQL query. Type your own on the <span className="font-console text-xs">gautam=#</span> line.
        </p>
      </section>
    </div>
  );
}

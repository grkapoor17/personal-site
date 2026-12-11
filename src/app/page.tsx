import { Console, type Preset } from "@/components/console/Console";
import { buildTables } from "@/components/console/tables";
import { posts } from "@/data/posts";
import { projects } from "@/data/projects";
import { site } from "@/data/site";
import { getMatchday } from "@/lib/matchday";

const presets: Preset[] = [
  { label: "projects", sql: "select name, summary, key_metric from projects;" },
  { label: "experience", sql: "select role, org, period, what from experience;" },
  { label: "stack", sql: "select * from stack;" },
  { label: "writing", sql: "select date, title from writing;" },
  { label: "contact", sql: "select * from contact;" },
  { label: "help", sql: "\\?" },
];

export default async function Home() {
  // Cached for hours (see lib/matchday); feeds the console's liverpool / nyfanaticos tables.
  const { liverpool, fanaticos } = await getMatchday();
  const tables = buildTables({ projects, posts, liverpool, fanaticos });

  return (
    <>
      <section className="pt-8 pb-12 sm:pt-14">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Hi, I&apos;m Gautam. I build data systems and the AI that runs on them.
        </h1>
        <div className="mt-6 space-y-4 text-lg leading-relaxed text-muted">
          <p>
            I&apos;m a data engineer at Trajektory in New York. I build the TV-viewership and social data
            pipelines (Snowflake, dbt, BigQuery) that pro sports teams use to value their sponsorships,
            including a 200 TB warehouse migration.
          </p>
          <p>
            On top of that data, I build with LLMs: an MCP server that gives AI agents safe access to a
            warehouse&apos;s semantic layer, a benchmark of 10 receipt-extraction pipelines, and{" "}
            <a href={site.links.splitnshare} className="text-accent hover:underline">
              SplitNShare
            </a>
            , an AI receipt-splitting iOS app I built and shipped solo. I studied Computer Science and Data
            Science at UChicago.
          </p>
        </div>
      </section>

      <section aria-label="Query my work" className="pb-8">
        <p className="mb-3 font-mono text-xs text-faint">
          Everything else is a query away. Click one, or type your own.
        </p>
        <Console tables={tables} presets={presets} />
      </section>
    </>
  );
}

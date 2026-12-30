import type { Project } from "@/data/projects";
import type { MatchResult } from "@/lib/matchday";
import { site } from "@/data/site";
import { sqlString, type Tables } from "./engine";

type Post = { title: string; href: string; date: string; summary: string };

const projectLinkLabels: Record<keyof Project["links"], string> = {
  site: "Site",
  appStore: "App Store",
  repo: "Code",
  writeup: "Write-up",
};

/** "Liverpool 1–2 FC Porto": home side first, like a real scoreline. */
function scoreline(team: string, r: MatchResult): string {
  const [ours, theirs] = r.score.split("–");
  return r.venue === "at" ? `${r.opponent} ${theirs}–${ours} ${team}` : `${team} ${ours}–${theirs} ${r.opponent}`;
}

function resultTable(team: string, r: MatchResult | null, description: string, href?: string) {
  return {
    description,
    hidden: true,
    columns: [
      { name: "date", kind: "mono" as const },
      { name: "competition", kind: "mono" as const },
      { name: "result", kind: "text" as const },
      { name: "outcome", kind: "mono" as const },
    ],
    rows: r
      ? [
          {
            date: { text: r.date },
            competition: { text: r.competition },
            result: { text: scoreline(team, r), href },
            outcome: { text: { W: "win", D: "draw", L: "loss" }[r.outcome] },
          },
        ]
      : [],
  };
}

/**
 * stack.used_in: each project name opens that project's record in the console, Trajektory
 * opens its page, anything else (this site) stays plain text. `text` keeps the plain list,
 * so `where used_in like '%receipt%'` still works.
 */
function usedIn(names: string[], projectNames: Set<string>) {
  return {
    text: names.join(", "),
    list: true,
    links: names.map((name) =>
      projectNames.has(name)
        ? { label: name, sql: `select * from projects where name = ${sqlString(name)};` }
        : name === "Trajektory"
          ? { label: name, href: site.links.trajektory }
          : { label: name },
    ),
  };
}

/** Everything the homepage console can query. Built on the server, passed to the client as data. */
export function buildTables({
  projects,
  posts,
  liverpool,
  fanaticos,
}: {
  projects: Project[];
  posts: Post[];
  liverpool: MatchResult | null;
  fanaticos: MatchResult | null;
}): Tables {
  const projectNames = new Set(projects.map((p) => p.name));
  return {
    projects: {
      description: "things I've built",
      drillKey: "name",
      columns: [
        { name: "name", kind: "key" },
        { name: "summary", kind: "text" },
        { name: "key_metric", kind: "mono", highlight: true },
        { name: "description", kind: "text" },
        { name: "stack", kind: "text" },
        { name: "links", kind: "text" },
      ],
      rows: projects.map((p) => ({
        name: { text: p.name },
        summary: { text: p.tagline },
        key_metric: { text: p.stat ?? "" },
        description: { text: `${p.metric ? `${p.metric}. ` : ""}${p.description}` },
        stack: { text: p.stack.join(", ") },
        links: {
          text: "",
          links: (Object.keys(projectLinkLabels) as (keyof Project["links"])[])
            .filter((k) => p.links[k])
            .map((k) => ({ label: projectLinkLabels[k], href: p.links[k]! })),
        },
      })),
    },

    experience: {
      description: "where I've worked and what I did",
      columns: [
        { name: "role", kind: "key" },
        { name: "org", kind: "mono" },
        { name: "period", kind: "mono" },
        { name: "what", kind: "text" },
      ],
      rows: [
        {
          role: { text: "Data Engineer" },
          org: { text: "Trajektory", href: site.links.trajektory },
          period: { text: "2024–now" },
          what: {
            text: "TV-viewership and social data pipelines that pro sports teams use to value sponsorships. A 200 TB warehouse migration, dbt models with data-quality checks, and an ETL rebuild that cut runtime ~80%.",
          },
        },
        {
          role: { text: "Solo founder" },
          org: { text: "SplitNShare", href: site.links.splitnshare },
          period: { text: "2025–now" },
          what: {
            text: "AI receipt-splitting iOS app, built and shipped solo: Textract plus a Claude fallback, 1,200+ downloads, 5.0★.",
          },
        },
        {
          role: { text: "Captain" },
          org: { text: "NY Fanaticos", href: "https://nyfanaticos.com" },
          period: { text: "now" },
          what: { text: "20+ player club in the Bowery Premier League. I also built and run nyfanaticos.com." },
        },
        {
          role: { text: "Student" },
          org: { text: "UChicago" },
          period: { text: "class of 2024" },
          what: { text: "Computer Science + Data Science. CS 154 TA, club soccer captain." },
        },
      ],
    },

    stack: {
      description: "what I use most",
      columns: [
        { name: "area", kind: "key" },
        { name: "tools", kind: "text" },
        { name: "used_in", kind: "text" },
      ],
      rows: [
        {
          area: { text: "data" },
          tools: { text: "Python, SQL, Snowflake, BigQuery, Databricks, dbt, DuckDB" },
          used_in: usedIn(["Trajektory", "Ballon d'Or leaderboard", "semantic-warehouse-mcp"], projectNames),
        },
        {
          area: { text: "ai" },
          tools: { text: "Claude API, MCP, agents, evals, structured outputs, Gemini" },
          used_in: usedIn(["semantic-warehouse-mcp", "receipt-bench", "SplitNShare"], projectNames),
        },
        {
          area: { text: "cloud" },
          tools: { text: "GCP (Cloud Run, Workflows, GCS), AWS (Lambda, Step Functions, S3, CloudFront, Textract, Cognito), Terraform" },
          used_in: usedIn(["Trajektory", "Ballon d'Or leaderboard", "SplitNShare"], projectNames),
        },
        {
          area: { text: "apps" },
          tools: { text: "TypeScript, Next.js, Vue, Swift, SwiftUI" },
          used_in: usedIn(["SplitNShare", "Ballon d'Or leaderboard", "nyfanaticos.com", "this site"], projectNames),
        },
      ],
    },

    writing: {
      description: "posts, newest first",
      columns: [
        { name: "date", kind: "mono" },
        { name: "title", kind: "text" },
        { name: "summary", kind: "text" },
      ],
      rows: [...posts]
        .sort((a, b) => b.date.localeCompare(a.date))
        .map((p) => ({ date: { text: p.date }, title: { text: p.title, href: p.href }, summary: { text: p.summary } })),
    },

    contact: {
      description: "how to reach me",
      columns: [
        { name: "channel", kind: "mono" },
        { name: "handle", kind: "text" },
      ],
      rows: [
        { channel: { text: "email" }, handle: { text: site.email, href: `mailto:${site.email}` } },
        { channel: { text: "github" }, handle: { text: "grkapoor17", href: site.links.github } },
        { channel: { text: "linkedin" }, handle: { text: "gautam-kapoor", href: site.links.linkedin } },
      ],
    },

    hobbies: {
      description: "off the clock",
      hidden: true,
      columns: [
        { name: "hobby", kind: "key" },
        { name: "detail", kind: "text" },
      ],
      rows: [
        { hobby: { text: "football (watching)" }, detail: { text: "Liverpool. Try: select * from liverpool;" } },
        {
          hobby: { text: "football (playing)" },
          detail: { text: "Captain of NY Fanaticos. Try: select * from nyfanaticos;" },
        },
      ],
    },

    liverpool: resultTable("Liverpool", liverpool, "latest Liverpool result, live"),
    nyfanaticos: resultTable("NY Fanaticos", fanaticos, "my club's latest result, live", "https://nyfanaticos.com"),
  };
}

/**
 * Portfolio projects. Add one entry per shipped project; the home page shows
 * the `featured` ones, the Projects page shows all of them in order.
 */

export type ProjectStatus = "live" | "building" | "planned";

export type Project = {
  slug: string;
  name: string;
  tagline: string;
  /** The single number that matters, shown prominently on the card. */
  metric?: string;
  /** Short version of the metric for the home-page table (fits one narrow column). */
  stat?: string;
  description: string;
  stack: string[];
  status: ProjectStatus;
  featured: boolean;
  links: {
    site?: string;
    repo?: string;
    appStore?: string;
    writeup?: string;
  };
};

export const projects: Project[] = [
  {
    slug: "ballon-dor-leaderboard",
    name: "Ballon d'Or leaderboard",
    tagline: "Who should win the Ballon d'Or vs. who the jury will pick, rebuilt every night.",
    metric: "24,000+ matches · real winner in the projected top 3 for 4 of 5 awards",
    stat: "winner in top 3, 4 of 5 awards",
    description:
      "A nightly pipeline (EventBridge, Step Functions and Lambda into S3, then Databricks) pulls the top-5 leagues, the Champions League and five international tournaments from API-Football, behind a data-quality gate. Databricks SQL builds a model ranking on the award's official criteria, comparing each player with his own position, and a ridge-regression projected vote fitted on how past juries voted (tested leave-one-award-out). The Vue site on S3 and CloudFront opens any player into the sum behind each part of his score, down to every match.",
    stack: ["Python", "SQL", "Databricks", "AWS Step Functions", "AWS Lambda", "Terraform", "Vue", "TypeScript"],
    status: "live",
    featured: true,
    links: {
      site: "https://d3saew43kk3ytz.cloudfront.net",
      repo: "https://github.com/grkapoor17/football-analytics",
    },
  },
  {
    slug: "semantic-warehouse-mcp",
    name: "semantic-warehouse-mcp",
    tagline: "MCP server giving AI agents safe SQL and dbt semantic-layer metrics.",
    metric: "450-run eval · 94% → 97% accuracy · 25% fewer tool calls",
    stat: "94% → 97% accuracy",
    description:
      "A TypeScript MCP server: read-only guardrails enforced by the database engine and its own parser, plus a compiler from dbt's semantic manifest to SQL that matches dbt MetricFlow on 12/12 reference queries. Evaluated with Claude, GPT and Gemini on a Fantasy Premier League warehouse built with dbt; the eval also found two gaps in the server, and fixing them took a hard question from 1/9 to 7/9 correct.",
    stack: ["TypeScript", "MCP", "DuckDB", "dbt", "Claude API", "OpenAI API", "Gemini API"],
    status: "live",
    featured: true,
    links: {
      repo: "https://github.com/grkapoor17/semantic-warehouse-mcp",
      writeup: "/writing/semantic-warehouse-mcp",
    },
  },
  {
    slug: "receipt-bench",
    name: "receipt-bench",
    tagline: "Open-source benchmark for receipt extraction: OCR vs. LLMs.",
    metric: "10 pipelines · 148 labeled receipts · best 96.6% split-correct",
    stat: "96.6% best split accuracy",
    description:
      "Benchmarks AWS Textract, my production Textract + Claude repair pipeline, and Claude, GPT and Gemini models reading the image directly, scored on whether every person's share of the bill comes out right, plus latency and cost. Found errors that pass deterministic totals checks (like Indonesian 28.182 read as 28.182 instead of 28,182), and used model agreement to catch 7 errors in my own labels.",
    stack: ["Python", "Claude API", "OpenAI API", "Gemini API", "AWS Textract", "GitHub Actions"],
    status: "live",
    featured: true,
    links: {
      repo: "https://github.com/grkapoor17/receipt-bench",
    },
  },
  {
    slug: "splitnshare",
    name: "SplitNShare",
    tagline: "AI receipt splitting for iOS, built and shipped solo.",
    metric: "1,200+ downloads · 5.0★ · 380+ bills worth $59K+ split",
    stat: "1,200+ downloads · 5.0★",
    description:
      "Scan a receipt, assign items to people, and settle up. Textract handles OCR; when a scan fails validation, a Claude fallback with deterministic totals checks repairs it, recovering 76% of failed scans. Serverless AWS backend (Lambda, Cognito, S3) running for about $3/month.",
    stack: ["Swift", "SwiftUI", "Python", "Claude API", "AWS Lambda", "Textract", "Cognito"],
    status: "live",
    featured: true,
    links: {
      site: "https://splitnshare.ai",
      appStore: "https://apps.apple.com/us/app/splitnshare/id6745573409",
    },
  },
  {
    slug: "groupchat-wrapped",
    name: "Group Chat Wrapped",
    tagline: "A year-in-review story for iMessage group chats that runs entirely in the browser.",
    metric: "535 MB Messages database → finished deck in ~2s, nothing uploaded",
    stat: "535 MB → deck in ~2s",
    description:
      "Drop your Messages folder on the page and get a tap-through deck: who carried the chat, who starts conversations, the driest texter, the message of the year and a full awards page. SQLite compiled to WebAssembly reads macOS's chat.db in a Web Worker, applying the write-ahead log in JavaScript, and a parity test checks the browser engine matches the Python CLI field for field. Decks are shared as links that carry the whole deck after the #, so no server ever sees them.",
    stack: ["JavaScript", "Python", "SQLite", "WebAssembly", "Web Workers", "GitHub Pages"],
    status: "live",
    featured: true,
    links: {
      site: "https://grkapoor17.github.io/groupchat-wrapped/",
      repo: "https://github.com/grkapoor17/groupchat-wrapped",
      writeup: "/writing/shinju-fc",
    },
  },
  {
    slug: "ny-fanaticos",
    name: "nyfanaticos.com",
    tagline: "Website for the NYC football club I captain.",
    stat: "Bowery Premier League",
    description:
      "Squad pages, fixtures, and results for a club in the Bowery Premier League. Match data syncs from the league's Google Sheets, so results update without a deploy.",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Google Sheets API", "Vercel"],
    status: "live",
    featured: true,
    links: {
      site: "https://nyfanaticos.com",
      repo: "https://github.com/grkapoor17/ny-fanaticos-website",
    },
  },
];

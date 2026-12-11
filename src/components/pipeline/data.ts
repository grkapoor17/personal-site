/**
 * Content for the homepage pipeline: five stages (left column, scrolls) and one
 * illustrative table (right column, sticky) that gets cleaned, modeled and queried
 * as the reader moves through the stages. Viewer numbers and values are made up;
 * the panel says so.
 */

export type StageLink = { label: string; href: string };

export type Stage = {
  key: string;
  /** Model name shown in the panel header at this stage. */
  model: string;
  title: string;
  body: string;
  links?: StageLink[];
  /** Panel footer line at this stage. */
  status: string;
};

export const STAGES: Stage[] = [
  {
    key: "ingest",
    model: "raw.broadcasts",
    title: "Data shows up messy.",
    body:
      "At Trajektory I build the pipelines that bring TV-viewership and social data in for pro sports teams: several providers, 5,000+ social accounts, and a 200 TB warehouse migration I owned end to end.",
    status: "6 rows · 2 duplicates · 3 bad formats · 1 null",
  },
  {
    key: "transform",
    model: "stg_broadcasts",
    title: "Then it has to be right.",
    body:
      "Dedupe, normalize, backfill, test. dbt models with data-quality checks that catch problems before a client does. We rebuilt a 6-hour social ETL as an event-driven pipeline on Cloud Run: about 80% faster, and daily failures down to near zero.",
    status: "4 rows · ✓ unique · ✓ not_null · ✓ formats",
  },
  {
    key: "model",
    model: "fct_sponsor_value",
    title: "Then it has to mean something.",
    body:
      "Viewership rolls up from station to market to event, then into sponsorship value: the number teams and agencies use to price a deal. Snowflake, dbt and BigQuery underneath.",
    status: "4 rows · + sponsor_value",
  },
  {
    key: "semantic",
    model: "semantic_layer",
    title: "Give the numbers names, so agents don't guess.",
    body:
      "semantic-warehouse-mcp is an MCP server that gives AI agents read-only SQL plus dbt's metric definitions. In a 450-run eval across Claude, GPT and Gemini it raised accuracy from 94% to 97% and cut tool calls by 25%.",
    links: [
      { label: "Write-up", href: "/writing/semantic-warehouse-mcp" },
      { label: "Code", href: "https://github.com/grkapoor17/semantic-warehouse-mcp" },
    ],
    status: "2 metrics · 2 dimensions",
  },
  {
    key: "serve",
    model: "agent",
    title: "Now AI can ask the questions.",
    body:
      "Agents are only as good as the data under them, and that's the part I build. I've shipped AI to real users too: SplitNShare reads receipts with Textract and a Claude fallback (~1,000 downloads), and receipt-bench compares 10 extraction pipelines head to head.",
    links: [
      { label: "SplitNShare", href: "https://splitnshare.ai" },
      { label: "receipt-bench", href: "https://github.com/grkapoor17/receipt-bench" },
    ],
    status: "1 row · 38 ms",
  },
];

export const STAGE_INDEX = {
  ingest: 0,
  transform: 1,
  model: 2,
  semantic: 3,
  serve: 4,
} as const;

export type Cell = {
  raw: string;
  /** Value after the transform stage, when it differs from `raw`. */
  clean?: string;
  /** Raw value is malformed or missing (shown in the `bad` color until cleaned). */
  dirty?: boolean;
  /** Small note shown after the clean value, e.g. "backfilled". */
  note?: string;
};

export type Row = {
  id: string;
  match: Cell;
  kickoff: Cell;
  viewers: Cell;
  /** Sponsorship value, appears at the model stage. */
  value?: string;
  /** Removed by the transform stage. */
  duplicate?: boolean;
  /** The row the agent's question returns. */
  answer?: boolean;
};

export const ROWS: Row[] = [
  {
    id: "liv-por",
    match: { raw: "LIV v POR" },
    kickoff: { raw: "2026-12-09 20:00" },
    viewers: { raw: "1,204,113" },
    value: "$412K",
  },
  {
    id: "liv-por-dup",
    duplicate: true,
    match: { raw: "liverpool-porto", dirty: true },
    kickoff: { raw: "09/12/26 8pm", dirty: true },
    viewers: { raw: "1204113", dirty: true },
  },
  {
    id: "che-liv",
    answer: true,
    match: { raw: "CHE v LIV" },
    kickoff: { raw: "05 Dec 12:30", dirty: true, clean: "2026-12-05 12:30" },
    viewers: { raw: "2,310,442" },
    value: "$790K",
  },
  {
    id: "che-liv-dup",
    duplicate: true,
    match: { raw: "CHE v LIV" },
    kickoff: { raw: "2026-12-05 12:30" },
    viewers: { raw: "2,310,442" },
  },
  {
    id: "sun-liv",
    match: { raw: "SUN v LIV" },
    kickoff: { raw: "2026-12-02 19:30" },
    viewers: { raw: "null", dirty: true, clean: "981,550", note: "backfilled" },
    value: "$336K",
  },
  {
    id: "nyf-bac",
    match: { raw: "NYF v BAC" },
    kickoff: { raw: "Dec 5", dirty: true, clean: "2026-12-05 14:00" },
    viewers: { raw: "37" },
    value: "$12",
  },
];

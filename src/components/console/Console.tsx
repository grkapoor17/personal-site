"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { execute, sqlString, type Cell, type Column, type Result, type Tables } from "./engine";

/**
 * The homepage: a SQL console over the site's own data, dressed as a terminal window so
 * nobody has to know SQL to use it. Each tab in the title bar runs a preset query (the
 * result shows at once; the query types itself into the prompt line so people see what
 * happened). Project rows open a detail record. The prompt line is a real input, with
 * SQL syntax colours, for anyone who wants to type.
 */

export type Preset = { label: string; table: string; sql: string };

const TYPE_MS = 12;
const HELP_SQL = "\\?";

/** Runs fn and reports how long it took in ms (for the status bar). Only called from event handlers. */
function timed<T>(fn: () => T): [T, number] {
  const t0 = performance.now();
  const out = fn();
  return [out, performance.now() - t0];
}

/** Runs a query in the console, for cells whose links are queries (e.g. stack.used_in → a project's record). */
const RunQuery = createContext<(sql: string) => void>(() => {});

const KEYWORDS = new Set(["select", "from", "where", "like", "ilike", "and", "or", "order", "by", "asc", "desc", "limit"]);

/** Splits a query into coloured tokens for the prompt line. Only colours; the engine does the parsing. */
function highlight(sql: string) {
  return (sql.match(/'[^']*'?|\\\w+|\w+|\s+|[^\w\s]/g) ?? []).map((t) => ({
    text: t,
    cls: KEYWORDS.has(t.toLowerCase())
      ? "sql-kw"
      : t.startsWith("'") || t.startsWith("\\")
        ? "sql-str"
        : /^\w/.test(t)
          ? "sql-id"
          : /^\s/.test(t)
            ? ""
            : "sql-punct",
  }));
}

export function Console({ tables, presets }: { tables: Tables; presets: Preset[] }) {
  const [input, setInput] = useState(presets[0].sql);
  const [result, setResult] = useState<Result | null>(() => execute(presets[0].sql, tables));
  // Bumped on every run, so a new result replays its entrance even when it's the same table.
  const [runId, setRunId] = useState(0);
  const history = useRef<string[]>([presets[0].sql]);
  const historyPos = useRef(1);
  const typing = useRef<ReturnType<typeof setInterval> | null>(null);
  const [ms, setMs] = useState<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  // First time the console scrolls into view, the tabs light up one by one so it's
  // obvious they're clickable.
  const [nudge, setNudge] = useState(false);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        setNudge(true);
        setTimeout(() => setNudge(false), 2400);
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(
    () => () => {
      if (typing.current) clearInterval(typing.current);
    },
    [],
  );

  // The coloured copy of the query sits under the (transparent) input; keep them scrolled together.
  useEffect(() => syncScroll(), [input]);

  function syncScroll() {
    if (shadowRef.current && inputRef.current) shadowRef.current.scrollLeft = inputRef.current.scrollLeft;
  }

  function stopTyping() {
    if (typing.current) clearInterval(typing.current);
    typing.current = null;
  }

  function run(sql: string, { animate = false } = {}) {
    stopTyping();
    const [r, took] = timed(() => execute(sql, tables));
    if (!r) return;
    setMs(took);
    if (r.kind === "clear") {
      setResult(null);
      setInput("");
      return;
    }
    setResult(r);
    setRunId((n) => n + 1);
    if (history.current.at(-1) !== sql) history.current.push(sql);
    historyPos.current = history.current.length;

    // The result is already on screen; the prompt line catches up, like someone typed it.
    if (!animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setInput(sql);
      return;
    }
    let n = 0;
    setInput("");
    typing.current = setInterval(() => {
      n += 2;
      setInput(sql.slice(0, n));
      if (n >= sql.length) stopTyping();
    }, TYPE_MS);
  }

  const go = (sql: string) => run(sql, { animate: true });

  /** "+ new query": show the help, empty the prompt, and (with a mouse) put the cursor in it. */
  function newQuery() {
    run(HELP_SQL);
    setInput("");
    if (window.matchMedia("(pointer: fine)").matches) inputRef.current?.focus();
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    const h = history.current;
    if (e.key === "ArrowUp" && h.length) {
      e.preventDefault();
      historyPos.current = Math.max(0, historyPos.current - 1);
      setInput(h[historyPos.current]);
    } else if (e.key === "ArrowDown" && h.length) {
      e.preventDefault();
      historyPos.current = Math.min(h.length, historyPos.current + 1);
      setInput(h[historyPos.current] ?? "");
    }
  }

  const activeTable = result?.kind === "rows" ? result.table : null;
  const helpActive = result?.kind === "help" || result?.kind === "list";
  const activePreset = presets.find((p) => p.table === activeTable);
  const rowCount = result?.kind === "rows" ? result.rows.length : null;
  const drillable = result?.kind === "rows" && !result.expanded && Boolean(result.drillKey);
  const description = activePreset && tables[activePreset.table]?.description;

  return (
    <div
      ref={rootRef}
      className="console-theme flex flex-col overflow-hidden rounded-xl bg-surface text-foreground shadow-2xl shadow-stone-900/30 ring-1 ring-line sm:h-[min(86svh,56rem)]"
    >
      {/* Title bar: window dots, then the sections as terminal tabs. On phones the tabs wrap into a 3×2 grid so none hide off-screen. */}
      <div className="flex items-stretch border-b border-line bg-background">
        <span aria-hidden className="hidden items-center gap-2 border-r border-line px-[18px] sm:flex">
          <span className="size-3 rounded-full bg-[#3a4a60]" />
          <span className="size-3 rounded-full bg-[#3a4a60]" />
          <span className="size-3 rounded-full bg-[#3a4a60]" />
        </span>
        <div role="tablist" aria-label="Sections" className="grid min-w-0 flex-1 grid-cols-3 sm:flex">
          {presets.map((p, i) => (
            <Tab
              key={p.label}
              active={activeTable === p.table}
              nudge={nudge && activeTable !== p.table}
              delay={i * 140}
              count={tables[p.table]?.rows.length}
              onClick={() => go(p.sql)}
            >
              {p.table}
            </Tab>
          ))}
          <Tab active={helpActive} nudge={nudge && !helpActive} delay={presets.length * 140} onClick={newQuery}>
            + new query
          </Tab>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          run(input);
        }}
        className="flex items-center gap-3 border-b border-line px-4 py-3 font-console text-[13px] sm:px-8 sm:py-4 sm:text-sm"
      >
        <label htmlFor="console-input" className="shrink-0 text-accent select-none">
          gautam=#
        </label>
        <div className="relative h-6 min-w-0 flex-1 leading-6">
          <div ref={shadowRef} aria-hidden className="pointer-events-none overflow-hidden whitespace-pre">
            {highlight(input).map((t, i) => (
              <span key={i} className={t.cls}>
                {t.text}
              </span>
            ))}
          </div>
          <input
            ref={inputRef}
            id="console-input"
            value={input}
            onChange={(e) => {
              stopTyping();
              setInput(e.target.value);
            }}
            onKeyDown={onKeyDown}
            onScroll={syncScroll}
            onSelect={syncScroll}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            enterKeyHint="go"
            placeholder="type a query and press Enter"
            aria-label="SQL query (optional: the tabs run these for you)"
            className="absolute inset-0 w-full bg-transparent text-transparent caret-accent outline-none selection:bg-accent/30 placeholder:text-faint"
          />
        </div>
        <button
          type="submit"
          className="shrink-0 rounded-md px-3 py-1.5 text-xs text-muted ring-1 ring-[#3a4a60] transition-colors hover:text-accent hover:ring-accent/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          run ⏎
        </button>
      </form>

      <div className="min-h-80 flex-1 overflow-y-auto overscroll-contain px-4 pt-3 pb-6 sm:px-8" aria-live="polite">
        {description && result?.kind === "rows" && !result.expanded && (
          <p className="mt-2 mb-1 text-[15px] text-muted">
            {description.charAt(0).toUpperCase() + description.slice(1)}
            {drillable && ". Pick one for the full record"}
          </p>
        )}
        {result ? (
          <RunQuery.Provider value={go}>
            <ResultView key={runId} result={result} presets={presets} onRun={go} />
          </RunQuery.Provider>
        ) : (
          <p className="mt-4 text-sm text-faint">Cleared. Pick a tab, or type a query.</p>
        )}
      </div>

      {/* Status bar */}
      <div className="flex items-center justify-between gap-4 border-t border-line bg-background px-4 py-2 font-console text-[11px] text-faint">
        <span className="flex items-center gap-2">
          <span aria-hidden className="size-1.5 rounded-full bg-accent" />
          gautam@nyc, read-only
        </span>
        <span className="tabular-nums">
          {rowCount !== null && `${rowCount} ${rowCount === 1 ? "row" : "rows"}`}
          {rowCount !== null && ms !== null && ` in ${ms < 1 ? ms.toFixed(2) : ms.toFixed(1)} ms`}
        </span>
      </div>
    </div>
  );
}

function Tab({
  active,
  nudge = false,
  delay = 0,
  count,
  onClick,
  children,
}: {
  active: boolean;
  nudge?: boolean;
  delay?: number;
  count?: number;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      style={nudge ? { animationDelay: `${delay}ms` } : undefined}
      className={`flex min-h-11 items-center justify-center gap-2 border-t-2 border-r border-r-line px-3 font-console text-[12px] whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent max-sm:border-b max-sm:border-b-line max-sm:[&:nth-child(3n)]:border-r-0 max-sm:[&:nth-child(n+4)]:border-b-0 sm:justify-start sm:px-[18px] sm:text-[13px] ${
        active
          ? "border-t-accent bg-surface text-accent sm:-mb-px"
          : "border-t-transparent text-muted hover:bg-surface/60 hover:text-foreground"
      } ${nudge ? "animate-[nudge_0.9s_ease-in-out_both]" : ""}`}
    >
      <span>{children}</span>
      {count !== undefined && <span className={`text-[11px] tabular-nums ${active ? "text-accent/80" : "text-faint"}`}>{count}</span>}
    </button>
  );
}

function ResultView({ result, presets, onRun }: { result: Result; presets: Preset[]; onRun: (sql: string) => void }) {
  switch (result.kind) {
    case "error":
      return (
        <div className="mt-4 space-y-1 font-console text-xs">
          <p className="text-bad">ERROR:&nbsp; {result.message}</p>
          {result.hint && <p className="text-muted">HINT:&nbsp; {result.hint}</p>}
        </div>
      );
    case "text":
      return (
        <div className="mt-4 space-y-1 text-sm text-muted">
          {result.lines.map((l) => (
            <p key={l}>{l}</p>
          ))}
        </div>
      );
    case "help":
      return (
        <div className="mt-4 space-y-5 text-[15px]">
          <p className="text-muted">
            The tabs are saved queries over a tiny, read-only SQL engine. Type your own on the line above, or click one of
            these:
          </p>
          <ul className="space-y-1.5">
            {[
              "select * from projects where name = 'receipt-bench';",
              "select tools from stack where area = 'ai';",
              "select title from writing where title like '%agent%';",
              "\\dt",
            ].map((sql) => (
              <li key={sql}>
                <QueryButton sql={sql} onRun={onRun}>
                  {sql}
                </QueryButton>
              </li>
            ))}
          </ul>
          <p className="text-faint">
            Enter runs a query, ↑ and ↓ step through history, and <span className="font-console text-[12px]">\dt</span> lists
            every table, including a few that aren&apos;t tabs.
          </p>
        </div>
      );
    case "list":
      return (
        <div className="mt-4 text-sm">
          <p className="mb-3 font-console text-[11px] text-faint">List of relations</p>
          <div className="grid grid-cols-[auto_auto_1fr] gap-x-6 gap-y-1.5">
            {result.tables.map((t) => (
              <div key={t.name} className="contents">
                <QueryButton sql={`select * from ${t.name};`} onRun={onRun}>
                  {t.name}
                </QueryButton>
                <span className="font-console text-[11px] tabular-nums text-faint">{t.rows}</span>
                <span className="text-muted">{t.description}</span>
              </div>
            ))}
          </div>
        </div>
      );
    case "rows":
      return <RowsView result={result} presets={presets} onRun={onRun} />;
    default:
      return null;
  }
}

function QueryButton({ sql, onRun, children }: { sql: string; onRun: (sql: string) => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={() => onRun(sql)}
      className="justify-self-start text-left font-console text-[13px] text-accent underline-offset-4 hover:underline"
    >
      {children}
    </button>
  );
}

/**
 * Query results as a board rather than a grid: the row's name big on the left, its text in
 * the middle, short values (dates, orgs, metrics) on the right. Long names (post titles)
 * stack above their text instead. Rows of a table with drill-down are whole-row buttons
 * that open the full record.
 */
function RowsView({
  result,
  presets,
  onRun,
}: {
  result: Extract<Result, { kind: "rows" }>;
  presets: Preset[];
  onRun: (sql: string) => void;
}) {
  const { columns, rows, expanded, drillKey, table } = result;
  const parent = presets.find((p) => p.table === table);
  const footer = `(${rows.length} ${rows.length === 1 ? "row" : "rows"})`;

  if (rows.length === 0) {
    return <p className="mt-4 font-console text-[11px] text-faint">(0 rows)</p>;
  }

  if (expanded) {
    return (
      <div className="pt-4">
        {parent && (
          <button
            type="button"
            onClick={() => onRun(parent.sql)}
            className="mb-6 text-sm text-muted transition-colors hover:text-accent"
          >
            ← All {parent.label.toLowerCase()}
          </button>
        )}
        <div className="space-y-10">
          {rows.map((row, r) => (
            <RecordView key={r} columns={columns} row={row} />
          ))}
        </div>
        <p className="mt-6 font-console text-[11px] text-faint">{footer}</p>
      </div>
    );
  }

  // Pick the row's title: its key column, else its first linked or text column.
  const title =
    columns.find((c) => c.kind === "key") ??
    columns.find((c) => rows[0][c.name]?.href) ??
    columns.find((c) => c.kind === "text") ??
    columns[0];
  const meta = columns.filter((c) => c !== title && c.kind === "mono");
  const body = columns.filter((c) => c !== title && c.kind !== "mono");
  const canDrill = Boolean(drillKey) && title.name === drillKey;

  // Size the titles from the longest one, so a result reads as one set.
  const longest = Math.max(...rows.map((row) => row[title.name]?.text.length ?? 0));
  const stacked = longest > 30;
  const titleSize = stacked
    ? "text-[1.6rem] sm:text-[1.85rem]"
    : longest <= 16
      ? "text-[2.1rem] sm:text-[2.5rem]"
      : "text-[1.75rem] sm:text-[1.9rem]";
  const grid = stacked
    ? "sm:grid-cols-[minmax(0,1fr)_14rem] sm:gap-x-9 [&>.meta]:sm:pt-1.5 [&>.title]:sm:col-start-1 [&>.body]:sm:col-start-1 [&>.meta]:sm:col-start-2 [&>.meta]:sm:row-span-2 [&>.meta]:sm:row-start-1"
    : "sm:grid-cols-[15rem_minmax(0,1fr)_14rem] sm:gap-x-9 [&>.body]:sm:pt-2.5 [&>.meta]:sm:pt-2.5";

  return (
    <ul>
      {rows.map((r, i) => {
        const row = r;
        const content = (
          <>
            <span className={`title block overflow-hidden pb-1 font-serif leading-[1.02] font-bold text-foreground ${titleSize}`}>
              <span
                className="block [overflow-wrap:anywhere] motion-safe:animate-[flip-in_0.44s_cubic-bezier(0.2,0.7,0.2,1)_both]"
                style={{ animationDelay: `${i * 70}ms` }}
              >
                {canDrill ? (
                  <span className="transition-colors group-hover:text-accent">{row[title.name]?.text}</span>
                ) : (
                  <CellView cell={row[title.name]} strong />
                )}
              </span>
            </span>
            <span className="body block space-y-1.5 text-base leading-relaxed text-muted">
              {body.map((c, j) =>
                row[c.name] && (row[c.name].text || row[c.name].links) ? (
                  <span key={c.name} className="block max-w-[62ch]">
                    {j > 0 && <span className="mr-2 font-console text-[11px] text-faint">{c.name.replace(/_/g, " ")}</span>}
                    <CellView cell={row[c.name]} />
                  </span>
                ) : null,
              )}
            </span>
            {meta.length > 0 && (
              <span className="meta block font-console text-[13px] leading-[1.7] text-faint sm:text-right">
                {meta.map((c) =>
                  c.highlight ? (
                    <span key={c.name} className="block font-serif text-[1.35rem] leading-[1.1] font-bold text-accent sm:text-[1.45rem]">
                      {row[c.name]?.text}
                    </span>
                  ) : (
                    <span key={c.name} className="block">
                      {row[c.name] && <CellView cell={row[c.name]} />}
                    </span>
                  ),
                )}
              </span>
            )}
          </>
        );
        const layout = `grid gap-y-2 border-t border-line py-5 sm:items-start ${grid}`;
        return (
          <li key={i}>
            {canDrill ? (
              <button
                type="button"
                onClick={() => onRun(`select * from ${table} where ${drillKey} = ${sqlString(row[drillKey!].text)};`)}
                className={`group -mx-3 w-[calc(100%+1.5rem)] rounded-lg px-3 text-left transition-colors hover:bg-background/70 focus-visible:outline-2 focus-visible:outline-accent ${layout}`}
              >
                {content}
              </button>
            ) : (
              <div className={layout}>{content}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** One record, every field: the detail view for a project (or any `where` that hits one row). */
function RecordView({ columns, row }: { columns: Column[]; row: Record<string, Cell> }) {
  return (
    <dl className="grid grid-cols-1 gap-y-3 text-base sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-x-8">
      {columns.map((c) =>
        row[c.name] ? (
          <div key={c.name} className="contents">
            <dt className="font-console text-[11px] text-faint sm:pt-1.5">{c.name.replace(/_/g, " ")}</dt>
            <dd
              className={`-mt-2 leading-relaxed sm:mt-0 ${
                c.kind === "key"
                  ? "font-serif text-[2.25rem] leading-none font-bold text-foreground sm:text-[2.75rem]"
                  : c.highlight
                    ? "font-serif text-[1.75rem] leading-tight font-bold text-accent"
                    : "max-w-[66ch] text-muted"
              }`}
            >
              <CellView cell={row[c.name]} />
            </dd>
          </div>
        ) : null,
      )}
    </dl>
  );
}

function CellView({ cell, strong = false }: { cell: Cell | undefined; strong?: boolean }) {
  const runQuery = useContext(RunQuery);
  if (!cell) return null;
  // Titles are links on their own, so they skip the underline and light up on hover instead.
  const link = strong
    ? "text-foreground transition-colors hover:text-accent"
    : "text-foreground underline decoration-accent decoration-2 underline-offset-4 transition-colors hover:text-accent";
  if (cell.links) {
    const items = cell.links.map((l) =>
      l.sql ? (
        <button key={l.label} type="button" onClick={() => runQuery(l.sql!)} className={`${link} text-left`}>
          {l.label}
        </button>
      ) : l.href ? (
        <Anchor key={l.label} href={l.href} className={link}>
          {l.label}
        </Anchor>
      ) : (
        <span key={l.label}>{l.label}</span>
      ),
    );
    if (cell.list) {
      return (
        <span>
          {items.map((item, i) => (
            <span key={i}>
              {i > 0 && ", "}
              {item}
            </span>
          ))}
        </span>
      );
    }
    return <span className="inline-flex flex-wrap gap-x-4 gap-y-1">{items}</span>;
  }
  if (cell.href) {
    return (
      <Anchor href={cell.href} className={link}>
        {cell.text}
      </Anchor>
    );
  }
  return <>{cell.text}</>;
}

function Anchor({ href, className, children }: { href: string; className: string; children: React.ReactNode }) {
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  }
  const external = href.startsWith("http");
  return (
    <a href={href} className={className} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {children}
      {external && " ↗"}
    </a>
  );
}

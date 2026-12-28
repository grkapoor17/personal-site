"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { execute, sqlString, type Cell, type Column, type Result, type Tables } from "./engine";

/**
 * The homepage: a SQL console over the site's own data, dressed as tabs so nobody has
 * to know SQL to use it. Tabs run a preset query (the result shows at once; the query
 * types itself into the prompt line so people see what happened). Project rows open a
 * detail record. The prompt line is a real input for anyone who wants to type.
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

export function Console({ tables, presets }: { tables: Tables; presets: Preset[] }) {
  const [input, setInput] = useState(presets[0].sql);
  const [result, setResult] = useState<Result | null>(() => execute(presets[0].sql, tables));
  const history = useRef<string[]>([presets[0].sql]);
  const historyPos = useRef(1);
  const typing = useRef<ReturnType<typeof setInterval> | null>(null);
  const [ms, setMs] = useState<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  // First time the console scrolls into view, the sidebar items light up one by one
  // so it's obvious they're clickable.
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

  // Preview-only font comparison: ?console=space swaps Martian Mono for Space Mono.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("console") === "space") {
      document.documentElement.dataset.console = "space";
    }
  }, []);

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

  return (
    <div
      ref={rootRef}
      className="console-theme flex flex-col overflow-hidden rounded-2xl bg-surface text-foreground shadow-2xl shadow-stone-900/25 ring-1 ring-black/10 dark:ring-white/10 sm:h-[min(86svh,56rem)]"
    >
      {/* Window chrome */}
      <div className="relative flex items-center border-b border-line bg-background px-4 py-3 font-console text-[11px] text-faint">
        <span aria-hidden className="flex gap-2">
          <span className="size-3 rounded-full bg-[#ff5f57]" />
          <span className="size-3 rounded-full bg-[#febc2e]" />
          <span className="size-3 rounded-full bg-[#28c840]" />
        </span>
        <span className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap">psql · gautam@nyc</span>
      </div>

      <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
        {/* The sections, as a database client's table list. Pills that wrap on phones. */}
        <nav aria-label="Sections" className="shrink-0 border-b border-line bg-background/70 p-3 sm:w-60 sm:border-r sm:border-b-0 sm:p-4">
          <p className="mb-2.5 px-1 font-console text-[10px] tracking-widest text-faint uppercase">
            Tables <span className="tracking-normal normal-case">· click to open</span>
          </p>
          <div role="tablist" className="flex flex-wrap gap-2 sm:flex-col sm:gap-1">
            {presets.map((p, i) => (
              <SidebarItem
                key={p.label}
                active={activeTable === p.table}
                nudge={nudge && activeTable !== p.table}
                delay={i * 140}
                icon={p.table}
                count={tables[p.table]?.rows.length}
                onClick={() => go(p.sql)}
              >
                {p.label.toLowerCase()}
              </SidebarItem>
            ))}
          </div>
          {/* Phones get the sections only; typing SQL on a phone keyboard is nobody's idea of fun. */}
          <div className="mt-6 hidden sm:block">
            <p className="mb-2.5 px-1 font-console text-[10px] tracking-widest text-faint uppercase">Or</p>
            <SidebarItem active={helpActive} icon="sql" onClick={() => go(HELP_SQL)}>
              write your own sql
            </SidebarItem>
          </div>
        </nav>

        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              run(input);
            }}
            className="flex items-center gap-2 border-b border-line px-4 py-3 font-console text-xs sm:px-6 sm:text-[13px]"
          >
            <label htmlFor="console-input" className="shrink-0 text-accent select-none">
              gautam=#
            </label>
            <input
              id="console-input"
              value={input}
              onChange={(e) => {
                stopTyping();
                setInput(e.target.value);
              }}
              onKeyDown={onKeyDown}
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              enterKeyHint="go"
              placeholder="type a query and press Enter"
              aria-label="SQL query (optional: the sections run these for you)"
              className="min-w-0 flex-1 bg-transparent text-muted caret-accent outline-none placeholder:text-faint focus:text-foreground"
            />
            <button
              type="submit"
              className="shrink-0 rounded-md px-2 py-1 text-[11px] text-faint ring-1 ring-line transition-colors hover:text-accent hover:ring-accent/50"
            >
              run ⏎
            </button>
          </form>

          <div className="min-h-80 flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6 sm:py-6" aria-live="polite">
            {activePreset && result?.kind === "rows" && !result.expanded && (
              <div className="mb-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <p className="font-serif text-2xl text-foreground">{activePreset.label}</p>
                <p className="text-sm text-faint">
                  {tables[activePreset.table]?.description}
                  {drillable && " · click one for details"}
                </p>
              </div>
            )}
            {result ? (
              <ResultView result={result} presets={presets} onRun={go} />
            ) : (
              <p className="text-sm text-faint">Cleared. Pick a section, or type a query.</p>
            )}
          </div>
        </div>
      </div>

      {/* Status bar */}
      <div className="flex items-center justify-between gap-4 border-t border-line bg-background px-4 py-2 font-console text-[10px] text-faint">
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="size-1.5 rounded-full bg-accent" />
          connected · read-only
        </span>
        <span className="tabular-nums">
          {rowCount !== null && `${rowCount} ${rowCount === 1 ? "row" : "rows"}`}
          {rowCount !== null && ms !== null && ` · ${ms < 1 ? ms.toFixed(2) : ms.toFixed(1)} ms`}
        </span>
      </div>
    </div>
  );
}

function SidebarItem({
  active,
  nudge = false,
  delay = 0,
  icon,
  count,
  onClick,
  children,
}: {
  active: boolean;
  nudge?: boolean;
  delay?: number;
  icon: string;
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
      className={`group flex items-center gap-2.5 rounded-lg px-3 py-2 text-left font-console text-[12px] whitespace-nowrap ring-1 transition-colors sm:w-full sm:py-2.5 sm:text-[13px] ${
        active
          ? "bg-accent-soft text-accent ring-accent/40"
          : "bg-surface/60 text-muted ring-line hover:bg-surface hover:text-foreground hover:ring-faint/50"
      } ${nudge ? "animate-[nudge_0.9s_ease-in-out_both]" : ""}`}
    >
      <TableIcon name={icon} />
      <span>{children}</span>
      {count !== undefined && (
        <span
          className={`ml-auto rounded-full px-1.5 py-px text-[10px] tabular-nums ${
            active ? "bg-accent/15 text-accent" : "bg-line text-faint group-hover:text-muted"
          }`}
        >
          {count}
        </span>
      )}
      <span aria-hidden className={`hidden text-[11px] sm:inline ${active ? "text-accent" : "text-transparent group-hover:text-faint"}`}>
        ›
      </span>
    </button>
  );
}

/** Small line icons for the sidebar, drawn at 16px with the text colour. */
function TableIcon({ name }: { name: string }) {
  const paths: Record<string, React.ReactNode> = {
    projects: (
      <>
        <path d="M12 3 3 7.5l9 4.5 9-4.5L12 3Z" />
        <path d="m3 12 9 4.5 9-4.5" />
        <path d="m3 16.5 9 4.5 9-4.5" />
      </>
    ),
    experience: (
      <>
        <rect x="3" y="7" width="18" height="13" rx="2" />
        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18" />
      </>
    ),
    stack: (
      <>
        <ellipse cx="12" cy="5.5" rx="8" ry="2.5" />
        <path d="M4 5.5v6c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5v-6" />
        <path d="M4 11.5v6c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5v-6" />
      </>
    ),
    writing: (
      <>
        <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z" />
        <path d="m13.5 6.5 4 4" />
      </>
    ),
    contact: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </>
    ),
    sql: (
      <>
        <path d="m5 8 4 4-4 4M12 17h7" />
      </>
    ),
  };
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="size-4 shrink-0">
      {paths[name]}
    </svg>
  );
}

function ResultView({ result, presets, onRun }: { result: Result; presets: Preset[]; onRun: (sql: string) => void }) {
  switch (result.kind) {
    case "error":
      return (
        <div className="space-y-1 font-console text-xs">
          <p className="text-bad">ERROR:&nbsp; {result.message}</p>
          {result.hint && <p className="text-muted">HINT:&nbsp; {result.hint}</p>}
        </div>
      );
    case "text":
      return (
        <div className="space-y-1 text-sm text-muted">
          {result.lines.map((l) => (
            <p key={l}>{l}</p>
          ))}
        </div>
      );
    case "help":
      return (
        <div className="space-y-5 text-sm">
          <p className="text-muted">
            The tabs are just saved queries. This is a tiny, read-only SQL engine over the site&apos;s data, so you can
            write your own in the line above. Click any of these to try one:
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
            Enter runs · ↑/↓ for history · <span className="font-console text-[11px]">\dt</span> lists every table, including a
            few that aren&apos;t tabs.
          </p>
        </div>
      );
    case "list":
      return (
        <div className="text-sm">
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
      className="justify-self-start text-left font-console text-xs text-accent underline-offset-2 hover:underline"
    >
      {children}
    </button>
  );
}

/**
 * Query results as a readable list rather than a grid: the row's name up top, short
 * values (dates, metrics, orgs) on the right, longer text underneath. Rows of a table
 * with drill-down are whole-row buttons that open the full record.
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
    return <p className="font-console text-[11px] text-faint">(0 rows)</p>;
  }

  if (expanded) {
    return (
      <div>
        {parent && (
          <button
            type="button"
            onClick={() => onRun(parent.sql)}
            className="mb-5 text-sm text-muted transition-colors hover:text-foreground"
          >
            ← All {parent.label.toLowerCase()}
          </button>
        )}
        <div className="space-y-8">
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

  return (
    <div>
      <ul className="-mx-2 sm:-mx-3">
        {rows.map((row, r) => {
          const content = (
            <>
              <div className="flex flex-col gap-y-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-x-4">
                <span className={`text-[17px] font-medium ${canDrill ? "text-foreground group-hover:text-accent" : "text-foreground"}`}>
                  {canDrill ? row[title.name]?.text : <CellView cell={row[title.name]} strong />}
                </span>
                {meta.length > 0 && (
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1 font-console text-[11px] text-faint">
                    {meta.map((c, i) =>
                      c.highlight ? (
                        <span key={c.name} className="rounded-full bg-accent-soft px-2.5 py-0.5 text-accent">
                          {row[c.name]?.text}
                        </span>
                      ) : (
                        <span key={c.name}>
                          {i > 0 && "· "}
                          {row[c.name] && <CellView cell={row[c.name]} />}
                        </span>
                      ),
                    )}
                  </span>
                )}
              </div>
              {body.map((c, i) =>
                row[c.name] && (row[c.name].text || row[c.name].links) ? (
                  <p key={c.name} className="mt-1 leading-relaxed text-muted">
                    {i > 0 && <span className="mr-2 font-console text-[11px] text-faint">{c.name.replace(/_/g, " ")}</span>}
                    <CellView cell={row[c.name]} />
                  </p>
                ) : null,
              )}
            </>
          );
          return (
            <li key={r}>
              {canDrill ? (
                <button
                  type="button"
                  onClick={() => onRun(`select * from ${table} where ${drillKey} = ${sqlString(row[drillKey!].text)};`)}
                  className="group flex w-full items-start gap-3 rounded-xl px-2 py-4 text-left ring-1 ring-transparent transition-colors hover:bg-background hover:ring-line sm:px-3"
                >
                  <RowNumber n={r} />
                  <div className="min-w-0 flex-1">{content}</div>
                  <span aria-hidden className="pt-0.5 text-faint transition-transform group-hover:translate-x-0.5 group-hover:text-accent">
                    →
                  </span>
                </button>
              ) : (
                <div className="flex items-start gap-3 px-2 py-4 sm:px-3">
                  <RowNumber n={r} />
                  <div className="min-w-0 flex-1">{content}</div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function RowNumber({ n }: { n: number }) {
  return (
    <span aria-hidden className="hidden w-5 shrink-0 pt-1.5 font-console text-[10px] text-faint/70 tabular-nums sm:block">
      {String(n + 1).padStart(2, "0")}
    </span>
  );
}

/** One record, every field: the detail view for a project (or any `where` that hits one row). */
function RecordView({ columns, row }: { columns: Column[]; row: Record<string, Cell> }) {
  return (
    <dl className="grid grid-cols-1 gap-y-3 text-[15px] sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-x-6">
      {columns.map((c) =>
        row[c.name] ? (
          <div key={c.name} className="contents">
            <dt className="font-console text-[11px] text-faint sm:pt-1">{c.name.replace(/_/g, " ")}</dt>
            <dd className={`-mt-2 leading-relaxed sm:mt-0 ${c.kind === "key" ? "text-lg font-medium text-foreground" : "text-muted"}`}>
              <CellView cell={row[c.name]} />
            </dd>
          </div>
        ) : null,
      )}
    </dl>
  );
}

function CellView({ cell, strong = false }: { cell: Cell | undefined; strong?: boolean }) {
  if (!cell) return null;
  const link = `text-accent underline-offset-2 hover:underline ${strong ? "font-medium" : ""}`;
  if (cell.links) {
    return (
      <span className="inline-flex flex-wrap gap-x-4 gap-y-1">
        {cell.links.map((l) => (
          <Anchor key={l.href} href={l.href} className={link}>
            {l.label}
          </Anchor>
        ))}
      </span>
    );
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

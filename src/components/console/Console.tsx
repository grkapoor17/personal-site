"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { execute, type Cell, type Column, type Result, type Tables } from "./engine";

/**
 * The homepage: a SQL console over the site's own data, dressed as tabs so nobody has
 * to know SQL to use it. Tabs run a preset query (the result shows at once; the query
 * types itself into the prompt line so people see what happened). Project rows open a
 * detail record. The prompt line is a real input for anyone who wants to type.
 */

export type Preset = { label: string; table: string; sql: string };

const TYPE_MS = 12;
const HELP_SQL = "\\?";

export function Console({ tables, presets }: { tables: Tables; presets: Preset[] }) {
  const [input, setInput] = useState(presets[0].sql);
  const [result, setResult] = useState<Result | null>(() => execute(presets[0].sql, tables));
  const history = useRef<string[]>([presets[0].sql]);
  const historyPos = useRef(1);
  const typing = useRef<ReturnType<typeof setInterval> | null>(null);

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
    const r = execute(sql, tables);
    if (!r) return;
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

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl bg-surface shadow-xl shadow-foreground/5 ring-1 ring-line sm:h-[min(86svh,56rem)]">
      {/* Window chrome: neutral dots, not traffic-light colours, so it reads as a terminal without shouting. */}
      <div className="relative flex items-center border-b border-line px-4 py-2.5 font-console text-[11px] text-faint">
        <span aria-hidden className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-line" />
          <span className="size-2.5 rounded-full bg-line" />
          <span className="size-2.5 rounded-full bg-line" />
        </span>
        <span className="absolute left-1/2 -translate-x-1/2">psql · gautam@nyc</span>
      </div>

      <div role="tablist" aria-label="Sections" className="flex items-end overflow-x-auto border-b border-line px-1 sm:gap-1 sm:px-3">
        {presets.map((p) => (
          <Tab key={p.label} active={activeTable === p.table} onClick={() => go(p.sql)}>
            {p.label}
          </Tab>
        ))}
        <span className="ml-auto" />
        {/* Phones get the tabs only; typing SQL on a phone keyboard is nobody's idea of fun. */}
        <span className="hidden sm:contents">
          <Tab active={helpActive} onClick={() => go(HELP_SQL)} title="Write your own SQL">
            &gt;_ sql
          </Tab>
        </span>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          run(input);
        }}
        className="flex items-center gap-2 border-b border-line bg-background/60 px-4 py-3 font-console text-xs sm:px-5 sm:text-[13px]"
      >
        <label htmlFor="console-input" className="shrink-0 text-faint select-none">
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
          aria-label="SQL query (optional: the tabs above run these for you)"
          className="min-w-0 flex-1 bg-transparent text-muted caret-accent outline-none placeholder:text-faint focus:text-foreground"
        />
        <button type="submit" className="shrink-0 text-xs text-faint transition-colors hover:text-accent">
          run ⏎
        </button>
      </form>

      <div className="min-h-80 flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6 sm:py-6" aria-live="polite">
        {result ? (
          <ResultView result={result} presets={presets} onRun={go} />
        ) : (
          <p className="text-sm text-faint">Cleared. Pick a tab above, or type a query.</p>
        )}
      </div>
    </div>
  );
}

function Tab({
  active,
  onClick,
  title,
  children,
}: {
  active: boolean;
  onClick: () => void;
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      title={title}
      onClick={onClick}
      className={`-mb-px shrink-0 border-b-2 px-2 py-3.5 font-console text-[11px] lowercase whitespace-nowrap transition-colors [font-stretch:75%] sm:px-3.5 sm:text-[13px] sm:[font-stretch:100%] ${
        active ? "border-accent font-medium text-foreground" : "border-transparent text-muted hover:text-foreground"
      }`}
    >
      {children}
    </button>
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
                  <span className="font-console text-[11px] text-faint">
                    {meta.map((c, i) => (
                      <span key={c.name}>
                        {i > 0 && " · "}
                        {row[c.name] && <CellView cell={row[c.name]} />}
                      </span>
                    ))}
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
                  onClick={() => onRun(`select * from ${table} where ${drillKey} = '${row[drillKey!].text}';`)}
                  className="group flex w-full items-start gap-3 rounded-lg px-2 py-4 text-left transition-colors hover:bg-background sm:px-3"
                >
                  <div className="min-w-0 flex-1">{content}</div>
                  <span aria-hidden className="pt-0.5 text-faint transition-transform group-hover:translate-x-0.5 group-hover:text-accent">
                    →
                  </span>
                </button>
              ) : (
                <div className="px-2 py-4 sm:px-3">{content}</div>
              )}
            </li>
          );
        })}
      </ul>
      <p className="mt-3 font-console text-[11px] text-faint">
        {footer}
        {canDrill && " · click one for details"}
      </p>
    </div>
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

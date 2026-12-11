"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { execute, type Cell, type Column, type Result, type Tables } from "./engine";

/**
 * The homepage: a SQL console over the site's own data. It renders with the first
 * preset already run (so projects are on the page with no clicks and no JS), then
 * lets people click presets, click a row to drill in, or type their own queries.
 */

export type Preset = { label: string; sql: string };

const TYPE_MS = 14;

export function Console({ tables, presets }: { tables: Tables; presets: Preset[] }) {
  const [input, setInput] = useState(presets[0].sql);
  const [result, setResult] = useState<Result | null>(() => execute(presets[0].sql, tables));
  const [ranSql, setRanSql] = useState(presets[0].sql);
  const history = useRef<string[]>([presets[0].sql]);
  const historyPos = useRef(1);
  const typing = useRef<ReturnType<typeof setInterval> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Stop any in-progress typing animation on unmount.
  useEffect(
    () => () => {
      if (typing.current) clearInterval(typing.current);
    },
    [],
  );

  function stopTyping() {
    if (typing.current) clearInterval(typing.current);
    typing.current = null;
  }

  function run(sql: string) {
    stopTyping();
    const r = execute(sql, tables);
    if (!r) return;
    if (r.kind === "clear") {
      setResult(null);
      setInput("");
      return;
    }
    setResult(r);
    setRanSql(sql);
    if (history.current.at(-1) !== sql) history.current.push(sql);
    historyPos.current = history.current.length;
  }

  /** Type a query into the box, then run it, like someone at the keyboard. */
  function typeAndRun(sql: string) {
    stopTyping();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setInput(sql);
      run(sql);
      return;
    }
    let n = 0;
    setInput("");
    typing.current = setInterval(() => {
      n += 2;
      setInput(sql.slice(0, n));
      if (n >= sql.length) {
        stopTyping();
        run(sql);
      }
    }, TYPE_MS);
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

  const drill = (table: string, key: string, value: string) =>
    typeAndRun(`select * from ${table} where ${key} = '${value}';`);

  return (
    <div className="overflow-hidden rounded-xl bg-surface shadow-sm ring-1 ring-line">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          run(input);
        }}
        className="flex items-center gap-2 border-b border-line px-4 py-3 font-mono text-sm"
      >
        <label htmlFor="console-input" className="shrink-0 text-faint select-none">
          gautam=#
        </label>
        <input
          id="console-input"
          ref={inputRef}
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
          placeholder="type a query, or \? for help"
          aria-label="SQL query"
          className="min-w-0 flex-1 bg-transparent text-foreground caret-accent outline-none placeholder:text-faint"
        />
        <button
          type="submit"
          className="shrink-0 rounded-md bg-accent-soft px-2.5 py-1 text-xs text-accent transition-opacity hover:opacity-80"
        >
          run ⏎
        </button>
      </form>

      <div className="flex flex-wrap gap-1.5 border-b border-line px-4 py-2.5 font-mono text-xs">
        {presets.map((p) => {
          const active = ranSql === p.sql;
          return (
            <button
              key={p.label}
              type="button"
              onClick={() => typeAndRun(p.sql)}
              aria-pressed={active}
              className={`rounded-md px-2.5 py-1 transition-colors ${
                active ? "bg-foreground text-background" : "text-muted ring-1 ring-line hover:text-foreground"
              }`}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      <div className="min-h-72 px-4 py-4" aria-live="polite">
        {result ? (
          <ResultView result={result} onDrill={drill} onRun={typeAndRun} />
        ) : (
          <p className="font-mono text-xs text-faint">Cleared. Pick a query above or type one.</p>
        )}
      </div>
    </div>
  );
}

function ResultView({
  result,
  onDrill,
  onRun,
}: {
  result: Result;
  onDrill: (table: string, key: string, value: string) => void;
  onRun: (sql: string) => void;
}) {
  switch (result.kind) {
    case "error":
      return (
        <div className="space-y-1 font-mono text-xs">
          <p className="text-bad">ERROR:&nbsp; {result.message}</p>
          {result.hint && <p className="text-muted">HINT:&nbsp; {result.hint}</p>}
        </div>
      );
    case "text":
      return (
        <div className="space-y-1 font-mono text-xs text-muted">
          {result.lines.map((l) => (
            <p key={l}>{l}</p>
          ))}
        </div>
      );
    case "help":
      return (
        <div className="space-y-4 text-sm">
          <div>
            <p className="font-mono text-xs text-faint">tables</p>
            <ul className="mt-1.5 space-y-1">
              {result.tables.map((t) => (
                <li key={t.name}>
                  <QueryButton sql={`select * from ${t.name};`} onRun={onRun}>
                    {t.name}
                  </QueryButton>{" "}
                  <span className="text-muted">· {t.description}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-mono text-xs text-faint">try</p>
            <ul className="mt-1.5 space-y-1">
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
          </div>
          <p className="text-muted">
            <span className="font-mono text-xs text-faint">keys</span> Enter runs · ↑/↓ history · click a highlighted name to open it ·{" "}
            <span className="font-mono text-xs">\dt</span> lists every table, including a few extras.
          </p>
        </div>
      );
    case "list":
      return (
        <div className="font-mono text-xs">
          <p className="mb-2 text-faint">List of relations</p>
          <div className="grid grid-cols-[auto_auto_1fr] gap-x-6 gap-y-1">
            <span className="text-faint">name</span>
            <span className="text-faint">rows</span>
            <span className="text-faint">description</span>
            {result.tables.map((t) => (
              <Row3 key={t.name} name={t.name} rows={t.rows} description={t.description} onRun={onRun} />
            ))}
          </div>
        </div>
      );
    case "rows":
      return <RowsView result={result} onDrill={onDrill} />;
    default:
      return null;
  }
}

function Row3({ name, rows, description, onRun }: { name: string; rows: number; description: string; onRun: (sql: string) => void }) {
  return (
    <>
      <QueryButton sql={`select * from ${name};`} onRun={onRun}>
        {name}
      </QueryButton>
      <span className="tabular-nums text-muted">{rows}</span>
      <span className="font-sans text-sm text-muted">{description}</span>
    </>
  );
}

function QueryButton({ sql, onRun, children }: { sql: string; onRun: (sql: string) => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={() => onRun(sql)} className="justify-self-start text-left font-mono text-xs text-accent hover:underline underline-offset-2">
      {children}
    </button>
  );
}

function RowsView({
  result,
  onDrill,
}: {
  result: Extract<Result, { kind: "rows" }>;
  onDrill: (table: string, key: string, value: string) => void;
}) {
  const { columns, rows, expanded, drillKey, table } = result;
  const footer = `(${rows.length} ${rows.length === 1 ? "row" : "rows"})`;
  const canDrill = Boolean(drillKey) && !expanded && columns.some((c) => c.name === drillKey);

  const cell = (col: Column, row: Record<string, Cell>) => {
    const c = row[col.name];
    if (!c) return null;
    if (canDrill && col.name === drillKey) {
      return (
        <button
          type="button"
          onClick={() => onDrill(table, drillKey!, c.text)}
          className="text-left font-medium text-accent hover:underline underline-offset-2"
        >
          {c.text}
        </button>
      );
    }
    return <CellView cell={c} kind={col.kind} />;
  };

  if (rows.length === 0) {
    return <p className="font-mono text-xs text-faint">(0 rows)</p>;
  }

  return (
    <div>
      {/* Aligned table on wider screens */}
      {!expanded && (
        <div
          className="hidden gap-x-6 sm:grid"
          style={{ gridTemplateColumns: columns.map((c) => (c.kind === "text" ? "minmax(0,1fr)" : "auto")).join(" ") }}
        >
          {columns.map((c) => (
            <span key={c.name} className="border-b border-line pb-1.5 font-mono text-xs text-faint">
              {c.name}
            </span>
          ))}
          {rows.map((row, r) =>
            columns.map((c) => (
              <div key={`${r}-${c.name}`} className="border-b border-line py-2.5 text-sm">
                {cell(c, row)}
              </div>
            )),
          )}
        </div>
      )}

      {/* One record per block: always on phones, and for single records / wide selects everywhere */}
      <div className={`space-y-4 ${expanded ? "" : "sm:hidden"}`}>
        {rows.map((row, r) => (
          <div key={r}>
            <p className="font-mono text-xs text-faint">-[ RECORD {r + 1} ]</p>
            <dl className="mt-1.5 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-sm">
              {columns.map((c) => (
                <div key={c.name} className="contents">
                  <dt className="pt-0.5 font-mono text-xs text-faint">{c.name}</dt>
                  <dd>{cell(c, row)}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>

      <p className="mt-3 font-mono text-xs text-faint">
        {footer}
        {canDrill && " · click a name to open it"}
      </p>
    </div>
  );
}

function CellView({ cell, kind }: { cell: Cell; kind: Column["kind"] }) {
  const style =
    kind === "mono" ? "font-mono text-xs text-muted" : kind === "key" ? "font-medium text-foreground" : "text-muted";

  if (cell.links) {
    return (
      <span className="flex flex-wrap gap-x-4 gap-y-1">
        {cell.links.map((l) => (
          <Anchor key={l.href} href={l.href} className="text-accent hover:underline underline-offset-2">
            {l.label}
          </Anchor>
        ))}
      </span>
    );
  }
  if (cell.href) {
    return (
      <Anchor href={cell.href} className={`${kind === "mono" ? "font-mono text-xs" : ""} text-accent hover:underline underline-offset-2`}>
        {cell.text}
      </Anchor>
    );
  }
  return <span className={style}>{cell.text}</span>;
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

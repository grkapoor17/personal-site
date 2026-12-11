"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/**
 * The pipeline's last stop: a psql-style console with a few preset queries over real
 * site data. It opens with the projects query already run, so the projects are on the
 * page without any clicking. Wide screens get psql's table output; narrow ones get its
 * expanded (\x) record output, which doesn't need horizontal scrolling.
 */

export type ConsoleCell = { text: string; href?: string };
export type ConsoleResult = { columns: string[]; rows: ConsoleCell[][] };
export type ConsoleQuery = { label: string; sql: string; result: ConsoleResult };

const TYPE_MS = 18;

export function Console({ queries }: { queries: ConsoleQuery[] }) {
  const [active, setActive] = useState(0);
  const [typed, setTyped] = useState(queries[0].sql.length);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const sql = queries[active].sql;
  const done = typed >= sql.length;

  useEffect(() => () => {
    if (timer.current) clearInterval(timer.current);
  }, []);

  function run(i: number) {
    if (timer.current) clearInterval(timer.current);
    setActive(i);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      setTyped(queries[i].sql.length);
      return;
    }
    setTyped(0);
    timer.current = setInterval(() => {
      setTyped((n) => {
        if (n + 1 >= queries[i].sql.length && timer.current) clearInterval(timer.current);
        return n + 1;
      });
    }, TYPE_MS);
  }

  return (
    <div className="rounded-xl bg-surface font-mono text-xs shadow-sm ring-1 ring-line">
      <div className="flex flex-wrap gap-2 border-b border-line p-3">
        {queries.map((q, i) => (
          <button
            key={q.label}
            type="button"
            onClick={() => run(i)}
            aria-pressed={i === active}
            className={`rounded-md px-2.5 py-1 transition-colors ${
              i === active ? "bg-accent-soft text-accent" : "bg-background text-muted ring-1 ring-line hover:text-foreground"
            }`}
          >
            {q.label}
          </button>
        ))}
      </div>

      <div className="min-h-64 p-4" aria-live="polite">
        <p className="whitespace-pre-wrap break-words">
          <span className="text-faint">gautam=# </span>
          <span className="text-foreground">{sql.slice(0, typed)}</span>
          <span
            aria-hidden
            className="ml-0.5 inline-block h-[1.05em] w-[0.5em] translate-y-[0.18em] bg-accent motion-safe:animate-pulse"
          />
        </p>
        {done && <Result result={queries[active].result} />}
      </div>
    </div>
  );
}

function CellText({ cell }: { cell: ConsoleCell }) {
  if (!cell.href) return <>{cell.text}</>;
  const external = cell.href.startsWith("http") || cell.href.startsWith("mailto:");
  const className = "text-accent underline-offset-2 hover:underline";
  return external ? (
    <a href={cell.href} target={cell.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className={className}>
      {cell.text}
    </a>
  ) : (
    <Link href={cell.href} className={className}>
      {cell.text}
    </Link>
  );
}

const pad = (s: string, n: number) => s + " ".repeat(Math.max(0, n - [...s].length));
const center = (s: string, n: number) => {
  const total = Math.max(0, n - [...s].length);
  const left = Math.floor(total / 2);
  return " ".repeat(left) + s + " ".repeat(total - left);
};

function Result({ result }: { result: ConsoleResult }) {
  const { columns, rows } = result;
  const widths = columns.map((c, i) => Math.max([...c].length, ...rows.map((r) => [...r[i].text].length)));
  const labelWidth = Math.max(...columns.map((c) => c.length));
  const footer = `(${rows.length} ${rows.length === 1 ? "row" : "rows"})`;

  return (
    <div className="mt-3 text-muted">
      {/* psql aligned table (sm and up) */}
      <pre className="hidden overflow-x-auto leading-relaxed sm:block">
        {" " + columns.map((c, i) => center(c, widths[i])).join(" | ") + "\n"}
        {widths.map((w) => "-".repeat(w + 2)).join("+") + "\n"}
        {rows.map((row, r) => (
          <span key={r}>
            {" "}
            {row.map((cell, i) => (
              <span key={i}>
                {i > 0 && " | "}
                <span className="text-foreground">
                  <CellText cell={cell} />
                </span>
                {i < row.length - 1 && " ".repeat(widths[i] - [...cell.text].length)}
              </span>
            ))}
            {"\n"}
          </span>
        ))}
        <span className="text-faint">{footer}</span>
      </pre>

      {/* psql expanded output (\x), for narrow screens */}
      <div className="space-y-3 leading-relaxed sm:hidden">
        {rows.map((row, r) => (
          <div key={r}>
            <p className="text-faint">-[ RECORD {r + 1} ]</p>
            {row.map((cell, i) => (
              <p key={i} className="flex gap-2">
                <span className="shrink-0 whitespace-pre text-faint">{pad(columns[i], labelWidth)} |</span>
                <span className="min-w-0 break-words text-foreground">
                  <CellText cell={cell} />
                </span>
              </p>
            ))}
          </div>
        ))}
        <p className="text-faint">{footer}</p>
      </div>
    </div>
  );
}

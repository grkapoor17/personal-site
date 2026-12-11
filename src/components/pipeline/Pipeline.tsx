"use client";

import { useEffect, useRef, useState } from "react";
import { ROWS, STAGES, STAGE_INDEX, type Cell, type Row } from "./data";

/**
 * Scroll-driven pipeline. The left column holds one block per stage; whichever block
 * crosses the middle of the viewport becomes the active stage, and the sticky panel
 * on the right re-renders the same table at that stage (raw → cleaned → modeled →
 * named → queried). Without JS the panel simply stays at the raw stage.
 */
export function Pipeline() {
  const [stage, setStage] = useState(0);
  const stepRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setStage(Number((entry.target as HTMLElement).dataset.stage));
        }
      },
      // A thin band acts as the trigger line: mid-screen on desktop, lower on phones,
      // where the sticky panel covers the top of the screen.
      {
        rootMargin: window.matchMedia("(min-width: 1024px)").matches
          ? "-50% 0px -48% 0px"
          : "-74% 0px -24% 0px",
      },
    );
    stepRefs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const goTo = (i: number) =>
    stepRefs.current[i]?.scrollIntoView({ behavior: "smooth", block: "center" });

  return (
    <div className="grid gap-x-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <div className="sticky top-0 z-10 -mx-5 bg-background/95 px-5 pt-3 pb-4 backdrop-blur-sm lg:col-start-2 lg:row-start-1 lg:mx-0 lg:flex lg:h-screen lg:items-center lg:self-start lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
        <Panel stage={stage} onSelect={goTo} />
      </div>

      <ol className="lg:col-start-1 lg:row-start-1">
        {STAGES.map((s, i) => (
          <li
            key={s.key}
            ref={(el) => {
              stepRefs.current[i] = el;
            }}
            data-stage={i}
            className="flex min-h-[62vh] flex-col justify-center py-10 lg:min-h-[78vh]"
          >
            <p className="font-mono text-xs text-faint">
              <span className={i <= stage ? "text-accent" : undefined}>{String(i + 1).padStart(2, "0")}</span>{" "}
              {s.key}
            </p>
            <h3
              className={`mt-3 text-2xl font-semibold tracking-tight transition-opacity duration-500 sm:text-[1.7rem] ${
                i === stage ? "opacity-100" : "opacity-40"
              }`}
            >
              {s.title}
            </h3>
            <p className="mt-3 leading-relaxed text-muted">{s.body}</p>
            {s.links && (
              <div className="mt-4 flex gap-5 text-sm">
                {s.links.map((link) => {
                  const external = link.href.startsWith("http");
                  return (
                    <a
                      key={link.href}
                      href={link.href}
                      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="font-medium text-accent underline-offset-4 hover:underline"
                    >
                      {link.label} {external ? "↗" : "→"}
                    </a>
                  );
                })}
              </div>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

// minmax(0, …) lets columns shrink below their content instead of overflowing.
const COLUMNS_BEFORE_MODEL = "minmax(0,1.15fr) minmax(0,1.4fr) minmax(0,1fr) minmax(0,0fr)";
const COLUMNS_WITH_VALUE = "minmax(0,0.95fr) minmax(0,0.95fr) minmax(0,1fr) minmax(0,1.1fr)";

function Panel({ stage, onSelect }: { stage: number; onSelect: (i: number) => void }) {
  const cleaned = stage >= STAGE_INDEX.transform;
  const modeled = stage >= STAGE_INDEX.model;
  const named = stage >= STAGE_INDEX.semantic;
  const served = stage >= STAGE_INDEX.serve;
  const columns = modeled ? COLUMNS_WITH_VALUE : COLUMNS_BEFORE_MODEL;

  return (
    <figure className="w-full rounded-xl bg-surface font-mono text-[11px] shadow-sm ring-1 ring-line sm:text-xs lg:text-[13px]">
      {/* Stage rail */}
      <div className="flex border-b border-line">
        {STAGES.map((s, i) => (
          <button
            key={s.key}
            type="button"
            onClick={() => onSelect(i)}
            aria-current={i === stage ? "step" : undefined}
            className={`relative flex-1 px-1 py-2.5 text-center transition-colors ${
              i === stage ? "text-foreground" : i < stage ? "text-muted" : "text-faint"
            } hover:text-foreground`}
          >
            {s.key}
            <span
              className={`absolute inset-x-2 bottom-0 h-0.5 rounded-full transition-colors duration-500 ${
                i <= stage ? "bg-accent" : "bg-transparent"
              }`}
            />
          </button>
        ))}
      </div>

      <div className="px-3 pt-3 pb-2 sm:px-4">
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-foreground">{STAGES[stage].model}</span>
          <span className="text-faint">illustrative data</span>
        </div>

        {/* Header */}
        <div
          className="mt-3 grid gap-2 border-b border-line pb-1.5 text-faint transition-[grid-template-columns] duration-700"
          style={{ gridTemplateColumns: columns }}
        >
          <Header name="match" tag={named ? "dim" : undefined} />
          <Header name={modeled ? "date" : cleaned ? "kickoff_utc" : "kickoff"} tag={named ? "dim" : undefined} />
          <Header name={named ? "audience" : "viewers"} tag={named ? "metric" : undefined} />
          <Header name={named ? "sponsor_value" : "value"} tag={named ? "metric" : undefined} clip />
        </div>

        {/* Rows */}
        <div>
          {ROWS.map((row) => (
            <RowView key={row.id} row={row} stage={stage} columns={columns} />
          ))}
        </div>

        {/* Agent query */}
        <div
          className={`grid transition-[grid-template-rows,opacity] duration-700 ${
            served ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="overflow-hidden">
            <div className="mt-3 space-y-1 rounded-lg bg-background p-2.5 ring-1 ring-line">
              <p>
                <span className="text-accent">agent ›</span>{" "}
                <span className="font-sans text-foreground">which match drove the most sponsor value?</span>
              </p>
              <p className="text-faint">query_metric(sponsor_value, group_by=match, limit=1)</p>
              <p className="text-foreground">← CHE v LIV · $790K</p>
            </div>
          </div>
        </div>

        <p className="mt-2.5 border-t border-line pt-2 text-faint">{STAGES[stage].status}</p>
      </div>
    </figure>
  );
}

function Header({ name, tag, clip }: { name: string; tag?: "dim" | "metric"; clip?: boolean }) {
  return (
    <span className={`flex flex-col items-start gap-0.5 whitespace-nowrap ${clip ? "overflow-hidden" : ""}`}>
      <span>{name}</span>
      {tag && (
        <span
          className={`rounded px-1 text-[9px] leading-tight lg:text-[10px] ${
            tag === "metric" ? "bg-accent-soft text-accent" : "bg-line text-muted"
          }`}
        >
          {tag}
        </span>
      )}
    </span>
  );
}

function RowView({ row, stage, columns }: { row: Row; stage: number; columns: string }) {
  const cleaned = stage >= STAGE_INDEX.transform;
  const modeled = stage >= STAGE_INDEX.model;
  const highlighted = row.answer && stage >= STAGE_INDEX.serve;
  const removed = row.duplicate && cleaned;

  return (
    <div
      className={`grid transition-[grid-template-rows,opacity] duration-700 ${
        removed ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100"
      }`}
      aria-hidden={removed || undefined}
    >
      <div className="overflow-hidden">
        <div
          className={`grid gap-2 border-b border-line py-1 transition-[grid-template-columns,background-color] duration-700 ${
            highlighted ? "-mx-1.5 rounded bg-accent-soft px-1.5" : ""
          }`}
          style={{ gridTemplateColumns: columns }}
        >
          <CellView cell={row.match} cleaned={cleaned} duplicate={row.duplicate && !cleaned} />
          <CellView cell={row.kickoff} cleaned={cleaned} dateOnly={modeled} />
          <CellView cell={row.viewers} cleaned={cleaned} showNote={stage === STAGE_INDEX.transform} />
          <span className="overflow-hidden whitespace-nowrap text-accent">{modeled ? row.value : ""}</span>
        </div>
      </div>
    </div>
  );
}

function CellView({
  cell,
  cleaned,
  duplicate,
  dateOnly,
  showNote,
}: {
  cell: Cell;
  cleaned: boolean;
  duplicate?: boolean;
  /** After modeling, kickoff rolls up to a date. */
  dateOnly?: boolean;
  showNote?: boolean;
}) {
  const fixed = cleaned && cell.dirty;
  const full = cleaned && cell.clean ? cell.clean : cell.raw;
  const value = dateOnly ? full.slice(0, 10) : full;
  const bad = cell.dirty && !cleaned;

  return (
    <span className="truncate" title={value}>
      {/* Keyed so the span remounts when the cell gets fixed and the flash plays once. */}
      <span
        key={fixed ? "fixed" : "raw"}
        className={`rounded-sm transition-colors duration-500 ${
          bad ? "text-bad underline decoration-bad/50 decoration-wavy underline-offset-2" : "text-foreground"
        } ${fixed ? "animate-[fixed-flash_1.4s_ease-out]" : ""}`}
      >
        {value}
      </span>
      {duplicate && <sup className="ml-1 text-[9px] text-bad">dup</sup>}
      {fixed && showNote && cell.note && <sup className="ml-1 hidden text-[9px] text-accent sm:inline">{cell.note}</sup>}
    </span>
  );
}

/**
 * Shinju FC: each fan's messages in the 3 hours after their own team's final whistle,
 * relative to their normal for that slot, split by result. Teal = win, gray = draw,
 * orange = loss (the site's validated teal/orange pair, gray as the neutral). Shapes
 * differ too (circle / diamond / square), so color is never the only cue.
 */

type Result = "W" | "D" | "L";

const ROWS: { name: string; team: string; lift: Record<Result, number> }[] = [
  { name: "UG", team: "Liverpool", lift: { W: 4.9, D: 0.5, L: 1.7 } },
  { name: "Harrison", team: "Liverpool", lift: { W: 3.1, D: 1.8, L: 0.4 } },
  { name: "Me", team: "Liverpool", lift: { W: 2.0, D: 2.9, L: 0.7 } },
  { name: "Matthew", team: "Man City", lift: { W: 1.8, D: 3.6, L: 1.0 } },
  { name: "Mickey", team: "Chelsea", lift: { W: 2.2, D: 1.7, L: 0.3 } },
];

const SERIES: { key: Result; label: string; color: string; shape: string }[] = [
  { key: "W", label: "After a win", color: "#0d9488", shape: "rounded-full" },
  { key: "D", label: "After a draw", color: "#78716c", shape: "rotate-45 rounded-[2px]" },
  { key: "L", label: "After a loss", color: "#ea580c", shape: "rounded-[2px]" },
];

const MAX = 5;
const TICKS = [0, 1, 2, 3, 4, 5];
const pct = (v: number) => `${(Math.min(v, MAX) / MAX) * 100}%`;

export function ShinjuMoodChart() {
  return (
    <figure className="mt-8 rounded-xl bg-surface p-4 ring-1 ring-line sm:p-6">
      <figcaption>
        <p className="font-semibold">After the final whistle</p>
        <p className="mt-1 text-sm text-muted">
          Messages in the 3 hours after their own team&apos;s game, compared with their normal. The dashed line is a
          normal day.
        </p>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
          {SERIES.map((s) => (
            <span key={s.key} className="flex items-center gap-2">
              <span className={`h-2.5 w-2.5 ${s.shape}`} style={{ background: s.color }} aria-hidden />
              {s.label}
            </span>
          ))}
        </div>
      </figcaption>

      <ul className="mt-5 space-y-3" role="list">
        {ROWS.map((row) => (
          <li
            key={row.name}
            className="grid grid-cols-[5.5rem_1fr] items-center gap-3 sm:grid-cols-[8rem_1fr]"
            title={`${row.name} (${row.team}): win ${row.lift.W}×, draw ${row.lift.D}×, loss ${row.lift.L}× normal`}
          >
            <span className="flex flex-col">
              <span className="text-sm font-medium">{row.name}</span>
              <span className="text-xs text-muted">{row.team}</span>
            </span>
            <span className="relative h-7">
              <span className="absolute inset-x-0 top-1/2 h-px bg-line" aria-hidden />
              <span
                className="absolute inset-y-0 border-l-2 border-dashed border-faint"
                style={{ left: pct(1) }}
                aria-hidden
              />
              {SERIES.map((s) => (
                <span
                  key={s.key}
                  title={`${s.label}: ${row.lift[s.key]}× normal`}
                  className={`absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 ring-2 ring-surface ${s.shape}`}
                  style={{ left: pct(row.lift[s.key]), background: s.color }}
                />
              ))}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-2 grid grid-cols-[5.5rem_1fr] gap-3 sm:grid-cols-[8rem_1fr]">
        <span />
        <span className="relative h-4 text-xs tabular-nums text-faint">
          {TICKS.map((t) => (
            <span key={t} className="absolute -translate-x-1/2" style={{ left: pct(t) }}>
              {t}×
            </span>
          ))}
        </span>
      </div>

      <p className="mt-4 text-sm text-muted">
        Liverpool: 63 wins, 27 draws, 20 losses. City: 71, 23, 18. Chelsea: 53, 25, 33. Hover a dot for its value.
      </p>
    </figure>
  );
}

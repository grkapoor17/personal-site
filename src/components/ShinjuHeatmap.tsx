/**
 * Shinju FC: how much more each person texts during a game than in the same weekday/time
 * slot with no game, by whose game it is. Sequential teal, binned into five validated steps;
 * every cell is also labeled, so color is never the only cue. In dark mode the ramp flips
 * (more = brighter). The outlined cell in each row is that person's own team.
 */

type Col = "Liverpool" | "Man City" | "Chelsea" | "World Cup";

const COLS: { key: Col; label: string }[] = [
  { key: "Liverpool", label: "Liverpool" },
  { key: "Man City", label: "City" },
  { key: "Chelsea", label: "Chelsea" },
  { key: "World Cup", label: "World Cup" },
];

const ROWS: { name: string; team: Col; lift: Record<Col, number> }[] = [
  { name: "Mickey", team: "Chelsea", lift: { Liverpool: 2.9, "Man City": 3.3, Chelsea: 10.2, "World Cup": 7.8 } },
  { name: "Matthew", team: "Man City", lift: { Liverpool: 4.8, "Man City": 8.6, Chelsea: 3.7, "World Cup": 7.3 } },
  { name: "Me", team: "Liverpool", lift: { Liverpool: 7.7, "Man City": 4.0, Chelsea: 4.2, "World Cup": 13.4 } },
  { name: "Harrison", team: "Liverpool", lift: { Liverpool: 7.6, "Man City": 4.8, Chelsea: 5.8, "World Cup": 15.8 } },
  { name: "UG", team: "Liverpool", lift: { Liverpool: 5.6, "Man City": 4.3, Chelsea: 4.9, "World Cup": 11.7 } },
];

// Light → dark teal in light mode; reversed in dark mode. Text picked for >= 4.5:1 on each fill.
const BINS = [
  { max: 4, label: "under 4×", cls: "bg-[#99f6e4] text-[#1c1917] dark:bg-[#134e4a] dark:text-white" },
  { max: 6, label: "4–6×", cls: "bg-[#2dd4bf] text-[#1c1917] dark:bg-[#0f766e] dark:text-white" },
  { max: 8, label: "6–8×", cls: "bg-[#0d9488] text-[#1c1917] dark:bg-[#0d9488] dark:text-[#1c1917]" },
  { max: 12, label: "8–12×", cls: "bg-[#0f766e] text-white dark:bg-[#2dd4bf] dark:text-[#1c1917]" },
  { max: Infinity, label: "12× or more", cls: "bg-[#134e4a] text-white dark:bg-[#99f6e4] dark:text-[#1c1917]" },
];

const bin = (v: number) => BINS.find((b) => v < b.max)!;

const TEAM_LABEL: Record<Col, string> = {
  Liverpool: "Liverpool",
  "Man City": "Man City",
  Chelsea: "Chelsea",
  "World Cup": "World Cup",
};

export function ShinjuHeatmap() {
  return (
    <figure className="mt-8 rounded-xl bg-surface p-4 ring-1 ring-line sm:p-6">
      <figcaption>
        <p className="font-semibold">Who shows up for whose games</p>
        <p className="mt-1 text-sm text-muted">
          Each person&apos;s messages during a game, compared with their own normal for that weekday and time.
          Outlined: their own team.
        </p>
      </figcaption>

      <div className="mt-5 grid grid-cols-[minmax(0,5.5rem)_repeat(4,minmax(0,1fr))] gap-0.5 text-sm sm:grid-cols-[8rem_repeat(4,minmax(0,1fr))]">
        <span />
        {COLS.map((c) => (
          <span key={c.key} className="pb-1.5 text-center text-xs text-muted">
            {c.label}
          </span>
        ))}
        {ROWS.map((row) => (
          <div key={row.name} className="contents">
            <span className="flex flex-col justify-center pr-2">
              <span className="font-medium">{row.name}</span>
              <span className="text-xs text-muted">{TEAM_LABEL[row.team]} fan</span>
            </span>
            {COLS.map((c) => {
              const v = row.lift[c.key];
              const own = c.key === row.team;
              return (
                <span
                  key={c.key}
                  title={`${row.name} (${TEAM_LABEL[row.team]} fan) during ${c.key === "World Cup" ? "World Cup 2026" : c.key} games: ${v}× their normal`}
                  className={`flex h-12 items-center justify-center rounded-[4px] font-medium tabular-nums ${bin(v).cls} ${
                    own ? "outline-2 -outline-offset-[3px] outline-surface ring-2 ring-foreground" : ""
                  }`}
                >
                  {v.toFixed(1)}×
                </span>
              );
            })}
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
        {BINS.map((b) => (
          <span key={b.label} className="flex items-center gap-1.5">
            <span className={`h-3 w-3 rounded-sm ${b.cls}`} aria-hidden />
            {b.label}
          </span>
        ))}
      </div>
    </figure>
  );
}

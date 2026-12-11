/**
 * Shinju FC gloating: each person's messages in the 3 hours after a rival team's game,
 * relative to their normal, when that rival lost (teal: good news for them) vs won
 * (orange). Same teal/orange meaning as the mood chart: teal = a result they'd enjoy.
 * Shapes differ too (filled circle vs square). Sorted by how much more they talk after
 * the loss.
 */

const ROWS: { who: string; rival: string; lost: number; won: number; nLost: number; nWon: number }[] = [
  { who: "Me", rival: "City", lost: 10.9, won: 2.0, nLost: 16, nWon: 69 },
  { who: "Mickey", rival: "City", lost: 4.1, won: 1.6, nLost: 18, nWon: 68 },
  { who: "Harrison", rival: "City", lost: 4.7, won: 2.7, nLost: 16, nWon: 69 },
  { who: "Mickey", rival: "Liverpool", lost: 3.1, won: 2.8, nLost: 18, nWon: 61 },
  { who: "UG", rival: "City", lost: 0.9, won: 1.6, nLost: 16, nWon: 69 },
  { who: "Me", rival: "Chelsea", lost: 4.0, won: 4.8, nLost: 31, nWon: 51 },
  { who: "Harrison", rival: "Chelsea", lost: 2.5, won: 3.6, nLost: 31, nWon: 51 },
  { who: "UG", rival: "Chelsea", lost: 1.9, won: 3.3, nLost: 31, nWon: 51 },
  { who: "Matthew", rival: "Chelsea", lost: 2.6, won: 4.7, nLost: 30, nWon: 53 },
  { who: "Matthew", rival: "Liverpool", lost: 1.7, won: 6.8, nLost: 18, nWon: 61 },
];

const COLOR = { lost: "#0d9488", won: "#ea580c" };
const MAX = 11;
const TICKS = [0, 2, 4, 6, 8, 10];
const pct = (v: number) => `${(Math.min(v, MAX) / MAX) * 100}%`;

export function ShinjuGloatChart() {
  return (
    <figure className="mt-8 rounded-xl bg-surface p-4 ring-1 ring-line sm:p-6">
      <figcaption>
        <p className="font-semibold">Gloating, measured</p>
        <p className="mt-1 text-sm text-muted">
          Messages in the 3 hours after a rival&apos;s game, compared with normal. Dashed line is a normal day.
        </p>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: COLOR.lost }} aria-hidden />
            After the rival lost
          </span>
          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-[2px]" style={{ background: COLOR.won }} aria-hidden />
            After the rival won
          </span>
        </div>
      </figcaption>

      <ul className="mt-5 space-y-2.5" role="list">
        {ROWS.map((r) => {
          const lo = Math.min(r.lost, r.won);
          const hi = Math.max(r.lost, r.won);
          return (
            <li
              key={`${r.who}-${r.rival}`}
              className="grid grid-cols-[7.5rem_1fr] items-center gap-3 sm:grid-cols-[10rem_1fr]"
              title={`${r.who}, after ${r.rival} games: ${r.lost}× normal when they lost (${r.nLost} games), ${r.won}× when they won (${r.nWon} games)`}
            >
              <span className="text-sm">
                <span className="font-medium">{r.who}</span>
                <span className="text-muted">, after {r.rival}</span>
              </span>
              <span className="relative h-6">
                <span className="absolute inset-y-0 border-l-2 border-dashed border-faint" style={{ left: pct(1) }} aria-hidden />
                <span
                  className="absolute top-1/2 h-0.5 -translate-y-1/2 bg-line"
                  style={{ left: pct(lo), width: `calc(${pct(hi)} - ${pct(lo)})` }}
                  aria-hidden
                />
                <span
                  title={`After ${r.rival} lost: ${r.lost}× normal`}
                  className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-surface"
                  style={{ left: pct(r.lost), background: COLOR.lost }}
                />
                <span
                  title={`After ${r.rival} won: ${r.won}× normal`}
                  className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-[2px] ring-2 ring-surface"
                  style={{ left: pct(r.won), background: COLOR.won }}
                />
              </span>
            </li>
          );
        })}
      </ul>

      <div className="mt-2 grid grid-cols-[7.5rem_1fr] gap-3 sm:grid-cols-[10rem_1fr]">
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
        Rivals only; Liverpool fans aren&apos;t counted for Liverpool games. 16 to 31 losses per row, so the small
        ones are noisy.
      </p>
    </figure>
  );
}

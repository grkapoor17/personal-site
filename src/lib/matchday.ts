import { cacheLife } from "next/cache";

/**
 * Latest results for the footer's matchday strip: Liverpool (ESPN's public
 * scoreboard feed, all competitions) and NY Fanaticos (the club site's
 * Supabase, read with its public anon key). Cached for hours; any failure
 * returns null so the footer just hides that team.
 */

export type MatchResult = {
  outcome: "W" | "D" | "L";
  /** Goals for–against, from our team's side. */
  score: string;
  opponent: string;
  /** "v" at home, "at" away, "v" when unknown. */
  venue: "v" | "at";
  competition: string;
  /** ISO date (YYYY-MM-DD). */
  date: string;
};

const LIVERPOOL_ESPN_ID = "364";
const TIMEOUT_MS = 5000;

function outcome(ours: number, theirs: number): MatchResult["outcome"] {
  if (ours > theirs) return "W";
  if (ours < theirs) return "L";
  return "D";
}

type EspnCompetitor = {
  id: string;
  homeAway: "home" | "away";
  score?: { displayValue?: string } | string;
  team: { shortDisplayName: string };
};

type EspnEvent = {
  date: string;
  league?: { abbreviation?: string; name?: string };
  competitions: {
    status: { type: { completed: boolean } };
    competitors: EspnCompetitor[];
  }[];
};

// Keyed by ESPN's league.name; anything else falls back to its abbreviation.
const COMPETITION_SHORT: Record<string, string> = {
  "English Premier League": "PL",
  "UEFA Champions League": "UCL",
  "English FA Cup": "FA Cup",
  "English Carabao Cup": "League Cup",
  "Club Friendly": "Friendly",
};

function goals(c: EspnCompetitor): number {
  const raw = typeof c.score === "string" ? c.score : c.score?.displayValue;
  return Number(raw ?? NaN);
}

async function getLiverpool(): Promise<MatchResult | null> {
  const res = await fetch(
    `https://site.api.espn.com/apis/site/v2/sports/soccer/all/teams/${LIVERPOOL_ESPN_ID}/schedule`,
    { signal: AbortSignal.timeout(TIMEOUT_MS) },
  );
  if (!res.ok) return null;
  const data = (await res.json()) as { events?: EspnEvent[] };

  const last = (data.events ?? [])
    .filter((e) => e.competitions[0]?.status.type.completed)
    .sort((a, b) => a.date.localeCompare(b.date))
    .at(-1);
  if (!last) return null;

  const competitors = last.competitions[0].competitors;
  const us = competitors.find((c) => c.id === LIVERPOOL_ESPN_ID);
  const them = competitors.find((c) => c.id !== LIVERPOOL_ESPN_ID);
  if (!us || !them) return null;

  const ours = goals(us);
  const theirs = goals(them);
  if (Number.isNaN(ours) || Number.isNaN(theirs)) return null;

  const league = last.league?.name ?? "";
  return {
    outcome: outcome(ours, theirs),
    score: `${ours}–${theirs}`,
    opponent: them.team.shortDisplayName,
    venue: us.homeAway === "home" ? "v" : "at",
    competition: COMPETITION_SHORT[league] ?? last.league?.abbreviation ?? league,
    date: last.date.slice(0, 10),
  };
}

type FanaticosRow = {
  match_date: string;
  opponent: string;
  home_away: "home" | "away" | null;
  our_score: number;
  opponent_score: number;
  pens_for: number | null;
  pens_against: number | null;
  competitions: { name: string } | null;
};

async function getFanaticos(): Promise<MatchResult | null> {
  const url = process.env.NYF_SUPABASE_URL;
  const key = process.env.NYF_SUPABASE_ANON_KEY;
  if (!url || !key) return null;

  const query =
    "select=match_date,opponent,home_away,our_score,opponent_score,pens_for,pens_against,competitions(name)" +
    "&status=eq.final&our_score=not.is.null&order=match_date.desc&limit=1";
  const res = await fetch(`${url}/rest/v1/matches?${query}`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) return null;
  const [row] = (await res.json()) as FanaticosRow[];
  if (!row) return null;

  // A draw decided on penalties counts as the shootout's result.
  const level = row.our_score === row.opponent_score;
  const pens = level && row.pens_for != null && row.pens_against != null;
  return {
    outcome: pens ? outcome(row.pens_for!, row.pens_against!) : outcome(row.our_score, row.opponent_score),
    score: `${row.our_score}–${row.opponent_score}${pens ? ` (${row.pens_for}–${row.pens_against} pens)` : ""}`,
    opponent: row.opponent,
    venue: row.home_away === "away" ? "at" : "v",
    competition: row.competitions?.name ?? "",
    date: row.match_date,
  };
}

async function safe<T>(load: () => Promise<T | null>): Promise<T | null> {
  try {
    return await load();
  } catch {
    return null;
  }
}

export async function getMatchday(): Promise<{
  liverpool: MatchResult | null;
  fanaticos: MatchResult | null;
}> {
  "use cache";
  cacheLife("hours");

  const [liverpool, fanaticos] = await Promise.all([safe(getLiverpool), safe(getFanaticos)]);
  return { liverpool, fanaticos };
}

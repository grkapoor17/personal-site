import { Suspense } from "react";
import { site } from "@/data/site";
import { getMatchday, type MatchResult } from "@/lib/matchday";

const commitSha = process.env.VERCEL_GIT_COMMIT_SHA;

/** A football scoreline, home side first: "Liverpool 1–2 FC Porto". */
function scoreline(team: string, result: MatchResult): string {
  const [ours, theirs] = result.score.split("–");
  return result.venue === "at"
    ? `${result.opponent} ${theirs}–${ours} ${team}`
    : `${team} ${ours}–${theirs} ${result.opponent}`;
}

/** Latest full-time results for Liverpool and NY Fanaticos, refreshed hourly. */
async function Matchday() {
  const { liverpool, fanaticos } = await getMatchday();
  const lines = [
    liverpool && { key: "lfc", text: scoreline("Liverpool", liverpool) },
    fanaticos && {
      key: "nyf",
      text: scoreline("NY Fanaticos", fanaticos),
      href: "https://nyfanaticos.com",
      title: "The NYC club I captain",
    },
  ].filter(Boolean) as { key: string; text: string; href?: string; title?: string }[];
  if (lines.length === 0) return null;

  return (
    <p className="text-faint">
      <span className="mr-2 font-mono text-xs">FT</span>
      {lines.map((line, i) => (
        <span key={line.key}>
          {i > 0 && <span className="mx-2">·</span>}
          {line.href ? (
            <a href={line.href} title={line.title} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-foreground">
              {line.text}
            </a>
          ) : (
            line.text
          )}
        </span>
      ))}
    </p>
  );
}

export function Footer() {
  return (
    <footer className="mx-auto mt-auto w-full max-w-2xl px-5 pt-24 pb-10">
      <div className="flex flex-col gap-3 border-t border-line pt-6 text-sm sm:flex-row sm:items-baseline sm:justify-between">
        <Suspense fallback={null}>
          <Matchday />
        </Suspense>
        <div className="flex gap-5 text-faint">
          <a href={site.links.github} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-foreground">
            GitHub
          </a>
          <a href={site.links.linkedin} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-foreground">
            LinkedIn
          </a>
          {commitSha && (
            <a
              href={`${site.links.github}/personal-site/commit/${commitSha}`}
              target="_blank"
              rel="noopener noreferrer"
              title="Deployed commit"
              className="font-mono text-xs transition-colors hover:text-foreground"
            >
              {commitSha.slice(0, 7)}
            </a>
          )}
        </div>
      </div>
    </footer>
  );
}

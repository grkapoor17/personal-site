import { Suspense } from "react";
import { site } from "@/data/site";
import { getMatchday, type MatchResult } from "@/lib/matchday";

const commit = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7);

const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

function Result({ team, href, result }: { team: string; href?: string; result: MatchResult }) {
  const tone = result.outcome === "W" ? "bg-accent text-white" : "bg-line text-muted";
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-2">
      {href ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className="text-foreground hover:text-accent">
          {team}
        </a>
      ) : (
        <span className="text-foreground">{team}</span>
      )}
      <span className={`rounded px-1 text-[0.7rem] font-medium leading-4 ${tone}`} aria-label={{ W: "won", D: "drew", L: "lost" }[result.outcome]}>
        {result.outcome}
      </span>
      <span className="tabular-nums text-foreground">{result.score}</span>
      <span>
        {result.venue} {result.opponent}
      </span>
      <span className="text-faint">
        {[result.competition, dateFormat.format(new Date(`${result.date}T00:00:00Z`))].filter(Boolean).join(" · ")}
      </span>
    </span>
  );
}

/** `-- matchday` line: latest Liverpool and NY Fanaticos results, refreshed hourly. */
async function Matchday() {
  const { liverpool, fanaticos } = await getMatchday();
  if (!liverpool && !fanaticos) return null;

  return (
    <div className="flex flex-col gap-2 font-mono text-xs text-muted">
      <span className="text-faint">-- matchday</span>
      {liverpool && <Result team="LFC" result={liverpool} />}
      {fanaticos && <Result team="NY Fanaticos" href="https://nyfanaticos.com" result={fanaticos} />}
    </div>
  );
}

export function Footer() {
  return (
    <footer className="mx-auto mt-auto w-full max-w-3xl px-4 pt-16 pb-10 sm:px-6">
      <div className="space-y-6 border-t border-line pt-6">
        <Suspense fallback={null}>
          <Matchday />
        </Suspense>
        <div className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-xs text-muted">
          <a href={`mailto:${site.email}`} className="hover:text-accent">
            email
          </a>
          <a href={site.links.github} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
            github
          </a>
          <a href={site.links.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
            linkedin
          </a>
          <span className="ml-auto text-faint">
            {site.location.toLowerCase()}
            {commit && (
              <>
                {" · build "}
                <a
                  href={`${site.links.github}/personal-site/commit/${process.env.VERCEL_GIT_COMMIT_SHA}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-accent"
                >
                  {commit}
                </a>
              </>
            )}
          </span>
        </div>
      </div>
    </footer>
  );
}

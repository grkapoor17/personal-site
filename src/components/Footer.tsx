import { site } from "@/data/site";

const commitSha = process.env.VERCEL_GIT_COMMIT_SHA;

export function Footer() {
  return (
    <footer className="site-frame mx-auto mt-auto w-full max-w-3xl px-4 pt-24 pb-10 sm:px-6">
      <div className="flex flex-wrap items-baseline gap-x-5 gap-y-2 border-t border-line pt-6 text-sm text-faint">
        <a href={`mailto:${site.email}`} className="transition-colors hover:text-foreground">
          Email
        </a>
        <a href={site.links.github} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-foreground">
          GitHub
        </a>
        <a href={site.links.linkedin} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-foreground">
          LinkedIn
        </a>
        <span className="ml-auto">
          {site.location}
          {commitSha && (
            <>
              {" · "}
              <a
                href={`${site.links.github}/personal-site/commit/${commitSha}`}
                target="_blank"
                rel="noopener noreferrer"
                title="Deployed commit"
                className="font-mono text-xs transition-colors hover:text-foreground"
              >
                {commitSha.slice(0, 7)}
              </a>
            </>
          )}
        </span>
      </div>
    </footer>
  );
}

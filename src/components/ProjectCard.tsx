import type { Project } from "@/data/projects";

const statusLabel: Record<Project["status"], string> = {
  live: "live",
  building: "in progress",
  planned: "planned",
};

const linkLabels: Record<keyof Project["links"], string> = {
  site: "site",
  appStore: "app store",
  repo: "code",
  writeup: "write-up",
};

/** Full project entry on /projects: a row in the list, anchored by slug. */
export function ProjectCard({ project }: { project: Project }) {
  const links = (Object.keys(linkLabels) as (keyof Project["links"])[]).filter(
    (key) => project.links[key],
  );

  return (
    <article id={project.slug} className="py-8">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-lg font-semibold tracking-tight">{project.name}</h2>
        <span className="flex shrink-0 items-center gap-1.5 font-mono text-xs text-muted">
          <span
            aria-hidden
            className={`h-1.5 w-1.5 rounded-full ${project.status === "live" ? "bg-accent" : "bg-faint"}`}
          />
          {statusLabel[project.status]}
        </span>
      </div>
      <p className="mt-1 text-muted">{project.tagline}</p>
      {project.metric && (
        <p className="mt-4 font-mono text-sm tabular-nums text-foreground">{project.metric}</p>
      )}
      <p className="mt-3 text-sm leading-relaxed text-muted">{project.description}</p>
      <p className="mt-4 font-mono text-xs text-faint">{project.stack.join(" · ").toLowerCase()}</p>
      {links.length > 0 && (
        <div className="mt-4 flex gap-5 font-mono text-sm">
          {links.map((key) => {
            const href = project.links[key]!;
            const external = href.startsWith("http");
            return (
              <a
                key={key}
                href={href}
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="text-accent hover:underline underline-offset-4"
              >
                {linkLabels[key]}
                {external ? " ↗" : " →"}
              </a>
            );
          })}
        </div>
      )}
    </article>
  );
}

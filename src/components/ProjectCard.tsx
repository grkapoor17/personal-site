import type { Project } from "@/data/projects";

const statusLabel: Record<Project["status"], string> = {
  live: "Live",
  building: "In progress",
  planned: "Planned",
};

const linkLabels: Record<keyof Project["links"], string> = {
  site: "Site",
  appStore: "App Store",
  repo: "Code",
  writeup: "Write-up",
};

/** Full project entry on /projects, anchored by slug. Status shows only when not live. */
export function ProjectCard({ project }: { project: Project }) {
  const links = (Object.keys(linkLabels) as (keyof Project["links"])[]).filter(
    (key) => project.links[key],
  );

  return (
    <article id={project.slug}>
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-lg font-semibold tracking-tight">{project.name}</h2>
        {project.status !== "live" && (
          <span className="shrink-0 text-xs text-faint">{statusLabel[project.status]}</span>
        )}
      </div>
      <p className="mt-1 text-muted">{project.tagline}</p>
      {project.metric && (
        <p className="mt-3 font-mono text-[0.8rem] tabular-nums text-foreground">{project.metric}</p>
      )}
      <p className="mt-3 text-sm leading-relaxed text-muted">{project.description}</p>
      <p className="mt-3 text-xs text-faint">{project.stack.join(" · ")}</p>
      {links.length > 0 && (
        <div className="mt-4 flex gap-5 text-sm">
          {links.map((key) => {
            const href = project.links[key]!;
            const external = href.startsWith("http");
            return (
              <a
                key={key}
                href={href}
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="text-foreground underline decoration-line underline-offset-4 transition-colors hover:decoration-accent"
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

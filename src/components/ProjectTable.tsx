import Link from "next/link";
import type { Project } from "@/data/projects";

/**
 * Home-page project list: name and short stat on one line, tagline under it. Each
 * row links to the project's full entry on /projects. No rules; spacing does the work.
 */
export function ProjectTable({ projects }: { projects: Project[] }) {
  return (
    <ul className="mt-6 space-y-6">
      {projects.map((project) => (
        <li key={project.slug}>
          <Link href={`/projects#${project.slug}`} className="group block">
            <span className="flex items-baseline justify-between gap-4">
              <span className="font-medium underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-accent">
                {project.name}
              </span>
              {project.stat && (
                <span className="hidden shrink-0 font-mono text-xs tabular-nums text-faint sm:inline">
                  {project.stat}
                </span>
              )}
            </span>
            <span className="mt-1 block text-sm text-muted">{project.tagline}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

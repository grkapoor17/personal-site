import Link from "next/link";
import type { Project } from "@/data/projects";

/**
 * Home-page result grid: one row per project (name, tagline, short stat), each
 * linking to its full entry on /projects. Column headers mimic a query result.
 */
export function ProjectTable({ projects }: { projects: Project[] }) {
  return (
    <div className="mt-5">
      <div className="hidden grid-cols-[1fr_auto] gap-6 border-b border-line pb-2 font-mono text-xs text-faint sm:grid">
        <span>name · description</span>
        <span>key_metric</span>
      </div>
      <ul className="divide-y divide-line border-y border-line sm:border-t-0">
        {projects.map((project) => (
          <li key={project.slug}>
            <Link
              href={`/projects#${project.slug}`}
              className="group -mx-3 grid gap-1 rounded-md px-3 py-4 transition-colors hover:bg-surface sm:grid-cols-[1fr_auto] sm:gap-6"
            >
              <span>
                <span className="font-medium group-hover:text-accent">{project.name}</span>
                <span className="mt-0.5 block text-sm text-muted">{project.tagline}</span>
              </span>
              {project.stat && (
                <span className="font-mono text-xs tabular-nums text-muted sm:pt-1 sm:text-right">
                  {project.stat}
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

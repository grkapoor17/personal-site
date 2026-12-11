import type { Metadata } from "next";
import { ProjectCard } from "@/components/ProjectCard";
import { Query, RowCount } from "@/components/Query";
import { projects } from "@/data/projects";

export const metadata: Metadata = {
  title: "Projects",
};

export default function ProjectsPage() {
  return (
    <section className="py-10 sm:py-12">
      <Query sql="select * from projects;" cursor />
      <h1 className="mt-6 text-3xl font-semibold tracking-tight sm:text-4xl">Projects</h1>
      <p className="mt-3 text-muted">Things I&apos;ve shipped, and what I&apos;m building next.</p>
      <div className="mt-6 divide-y divide-line border-y border-line">
        {projects.map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
      </div>
      <RowCount count={projects.length} />
    </section>
  );
}

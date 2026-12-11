import type { Metadata } from "next";
import { ProjectCard } from "@/components/ProjectCard";
import { Query, RowCount } from "@/components/Query";
import { projects } from "@/data/projects";

export const metadata: Metadata = {
  title: "Projects",
};

export default function ProjectsPage() {
  return (
    <section className="pt-8 pb-8 sm:pt-14">
      <Query sql="select * from projects;" table="projects" cursor />
      <h1 className="mt-4 text-3xl font-semibold tracking-tight">Projects</h1>
      <p className="mt-2 text-muted">Things I&apos;ve shipped, and what I&apos;m building next.</p>
      <div className="mt-12 space-y-14">
        {projects.map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
      </div>
      <div className="mt-12">
        <RowCount count={projects.length} />
      </div>
    </section>
  );
}

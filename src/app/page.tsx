import Link from "next/link";
import { ProjectCard } from "@/components/ProjectCard";
import { projects } from "@/data/projects";
import { site } from "@/data/site";

export default function Home() {
  const featured = projects.filter((project) => project.featured);

  return (
    <>
      <section className="py-12 sm:py-16">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Hi, I&apos;m Gautam. I build data systems and the AI that runs on them.
        </h1>
        <div className="mt-6 space-y-4 text-lg leading-relaxed text-muted">
          <p>
            I&apos;m a data engineer at Trajektory in New York. I build the TV-viewership and social
            data pipelines (Snowflake, dbt, BigQuery) that pro sports teams use to value their
            sponsorships, including a 200 TB warehouse migration.
          </p>
          <p>
            On top of that data, I build with LLMs: an MCP server that gives AI agents safe access to a
            warehouse&apos;s semantic layer, a benchmark of 10 receipt-extraction pipelines, and{" "}
            <a href={site.links.splitnshare} className="text-accent hover:underline">
              SplitNShare
            </a>
            , an AI receipt-splitting iOS app I built and shipped solo (~1,000 downloads, 5.0★). I
            studied Computer Science and Data Science at UChicago.
          </p>
        </div>
      </section>

      <section className="pb-12">
        <div className="flex items-baseline justify-between">
          <h2 className="text-xl font-semibold">Projects</h2>
          <Link href="/projects" className="text-sm text-accent hover:underline">
            All projects →
          </Link>
        </div>
        <div className="mt-6 grid gap-4">
          {featured.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      </section>
    </>
  );
}

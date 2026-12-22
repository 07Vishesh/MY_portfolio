import DemoLink from "./DemoLink";
import type { ProjectData } from "@/lib/data";

import ProjectExample from "./ProjectExample";

type Props = {
  project: ProjectData;
  flipped: boolean;
  onDetails: () => void;
};

export default function ProjectCard({ project, flipped, onDetails }: Props) {
  return (
    <article className="project-card">
      <div className="project-description">
        <p className="text-[var(--text-secondary)] text-xs font-mono">
          {project.status} · {project.category}
        </p>
        <h2 className="mt-3 font-bold text-2xl sm:text-3xl tracking-tight">
          {project.title}
        </h2>
        <div key={String(flipped)} className="project-content">
          {flipped ? (
            <>
              <p>{project.approach}</p>
              <ul className="list-disc pl-5 space-y-1">
                {project.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </>
          ) : (
            <p>{project.subtitle}</p>
          )}
          {project.prototypeDisclaimer && (
            <p className="rounded-xl p-3 text-[var(--text-primary)] bg-[var(--glass)] text-sm">
              {project.prototypeDisclaimer}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            {(flipped ? project.tags : project.tags.slice(0, 4)).map((tag) => (
              <span
                className="rounded-md bg-[var(--border-color)] px-2 py-1 text-xs"
                key={tag}
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-3 items-center">
          <button
            className="bg-[var(--text-primary)] text-[var(--bg-color)] font-bold rounded-full px-4 py-3 text-sm"
            onClick={onDetails}
          >
            Read case study <span aria-hidden="true">↗</span>
          </button>
          <DemoLink url={project.demoUrl} />
          {project.githubUrl && (
            <a
              className="text-sm underline"
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub ↗
            </a>
          )}
        </div>
      </div>
      <ProjectExample id={project.id} />
    </article>
  );
}

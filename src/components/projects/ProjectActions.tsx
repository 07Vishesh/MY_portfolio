import { ArrowUpRight } from "lucide-react";
import { useWorld } from "@/lib/WorldContext";
import type { ProjectData } from "@/lib/data";
import DemoLink from "./DemoLink";

export default function ProjectActions({ project }: { project: ProjectData }) {
  const { openProjectDetail } = useWorld();
  return (
    <div className="project-actions">
      <button
        className="text-action"
        onClick={() => openProjectDetail(project.id)}
      >
        Explore project <ArrowUpRight size={17} />
      </button>
      <DemoLink url={project.demoUrl} />
    </div>
  );
}

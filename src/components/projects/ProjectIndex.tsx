import { ArrowUpRight } from "lucide-react";
import { projectsData } from "@/lib/data";
import { useWorld } from "@/lib/WorldContext";

const lines = Array.from({ length: 22 }, (_, i) => i);

export function Motif({ id }: { id: string }) {
  return (
    <svg
      className="project-motif"
      viewBox="0 0 360 128"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
    >
      {lines.map((i) => {
        switch (id) {
          case "aquaalert":
            return (
              <path
                key={i}
                d={`M-10 ${54 + i * 4} Q 60 ${-55 + i * 7} 176 ${64 + i * 2} T370 ${8 + i * 4}`}
              />
            );
          case "studyassistant":
            return (
              <ellipse
                key={i}
                cx="180"
                cy="64"
                rx="107"
                ry="28"
                transform={`rotate(${i * 7} 180 64)`}
              />
            );
          case "boxcricket":
            return (
              <rect
                key={i}
                x={34 + i * 7}
                y={-26 + i * 2}
                width="118"
                height="127"
                rx="12"
                transform="rotate(-18 180 64)"
              />
            );
          default:
            return (
              <circle
                key={i}
                cx={106 + i * 7}
                cy={64 + Math.sin(i / 3) * 23}
                r={24 + i * 1.65}
              />
            );
        }
      })}
    </svg>
  );
}
export default function ProjectIndex() {
  const { openProjectDetail } = useWorld();
  return (
    <div className="project-index">
      {projectsData.map((project, i) => (
        <button
          key={project.id}
          data-project={project.id}
          onClick={() => openProjectDetail(project.id)}
          style={{ animationDelay: `${i * 55}ms` }}
        >
          <Motif id={project.id} />
          <span className="index-label">
            <span className="caption">
              0{i + 1} / {project.category}
            </span>
            <strong>{project.shortTitle}</strong>
            <ArrowUpRight size={24} aria-hidden="true" />
          </span>
        </button>
      ))}
    </div>
  );
}

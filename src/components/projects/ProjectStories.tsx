"use client";
import ProjectActions from "./ProjectActions";
import { useState } from "react";
import { ArrowLeft, ArrowRight, MoveHorizontal } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useTransform,
} from "motion/react";
import { projectsData, type ProjectData } from "@/lib/data";
import { useStill } from "../motion/useStill";
import { Motif } from "./ProjectIndex";

const total = projectsData.length;

function Story({
  project,
  move,
  still,
}: {
  project: ProjectData;
  move: (step: number) => void;
  still: boolean;
}) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-230, 0, 230], [-7, 0, 7]);
  return (
    <motion.article
      className="story-face"
      data-project={project.id}
      style={{ x, rotate }}
      drag={still ? false : "x"}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.58}
      dragMomentum={false}
      dragSnapToOrigin
      onDragEnd={(_, info) => {
        const distance = info.offset.x;
        if (
          Math.abs(distance) > 64 ||
          (Math.abs(distance) > 18 && Math.abs(info.velocity.x) > 540)
        )
          move(distance < 0 ? 1 : -1);
      }}
    >
      <Motif id={project.id} />
      <div className="story-text">
        <h3>{project.shortTitle}</h3>
        <p className="caption">The challenge</p>
        <p>{project.problem}</p>
        <p className="caption">My approach</p>
        <p>{project.approach}</p>
        {project.prototypeDisclaimer && (
          <small>{project.prototypeDisclaimer}</small>
        )}
      </div>
    </motion.article>
  );
}

export default function ProjectStories() {
  const still = useStill();
  const [{ index, direction }, setPage] = useState({ index: 0, direction: 1 });
  function move(step: number) {
    if (!step) return;
    setPage((prev) => ({
      index: (prev.index + step + total) % total,
      direction: Math.sign(step),
    }));
  }
  const project = projectsData[index];
  return (
    <div
      className="stories"
      role="region"
      aria-label="Project stories"
      aria-roledescription="carousel"
      onKeyDown={(event) => {
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
          event.preventDefault();
          move(event.key === "ArrowRight" ? 1 : -1);
        }
      }}
    >
      <div className="story-controls">
        <div className="story-select" role="group" aria-label="Choose a story">
          {projectsData.map((p, i) => (
            <button
              key={p.id}
              aria-pressed={i === index}
              onClick={() => move(i - index)}
            >
              <span className="caption">0{i + 1}</span>
              {p.shortTitle}
              {index === i && (
                <motion.i
                  layoutId={still ? undefined : "story-line"}
                  transition={{ type: "spring", stiffness: 420, damping: 36 }}
                />
              )}
            </button>
          ))}
        </div>
        <div className="story-pager">
          <button
            className="round"
            aria-label="Previous story"
            onClick={() => move(-1)}
          >
            <ArrowLeft size={18} />
          </button>
          <span className="caption" aria-live="polite" aria-atomic="true">
            0{index + 1} / 0{total}
            <span className="sr-only"> {project.shortTitle}</span>
          </span>
          <button
            className="round"
            aria-label="Next story"
            onClick={() => move(1)}
          >
            <ArrowRight size={18} />
          </button>
        </div>
        <ProjectActions project={project} />
      </div>
      <div className="story-stack">
        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            key={project.id}
            className="story-sheet"
            initial={still ? false : { scale: 0.94, y: 18, opacity: 0.4 }}
            animate={{ scale: 1, x: 0, y: 0, rotate: 0, opacity: 1 }}
            variants={{
              leave: (sign: number) => ({
                x: sign * -135,
                y: 12,
                rotate: sign * -7,
                opacity: 0,
              }),
            }}
            exit={still ? undefined : "leave"}
            transition={{
              duration: still ? 0 : 0.34,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <Story project={project} move={move} still={still} />
          </motion.div>
        </AnimatePresence>
        {!still && (
          <span className="story-hint caption">
            <MoveHorizontal size={16} /> Drag to change project
          </span>
        )}
      </div>
    </div>
  );
}

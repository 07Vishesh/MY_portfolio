"use client";

import DemoLink from "../projects/DemoLink";
import { useWorld } from "@/lib/WorldContext";
import { useCallback, useEffect, useRef, useState } from "react";
import { ignoreShortcut } from "@/lib/utils";
import ProjectCard from "../projects/ProjectCard";
import { projectsData } from "@/lib/data";

export default function ProjectsRoom() {
  const {
    portfolio,
    state,
    exitSection,
    openContactWithPrefill,
    openProjectDetail,
  } = useWorld();
  const dialog = useRef<HTMLDialogElement>(null);
  const [flipped, setFlipped] = useState(false);
  const index = Math.max(
    0,
    projectsData.findIndex((p) => p.id === state.activeProjectId),
  );
  const active = projectsData[index];
  const project = { ...active, subtitle: portfolio.copy[active.id] };
  const total = projectsData.length;

  const select = useCallback(
    (next: number) => {
      setFlipped(false);
      openProjectDetail(projectsData[(next + total) % total].id);
    },
    [openProjectDetail, total],
  );

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (ignoreShortcut(event)) return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        select(index + (event.key === "ArrowLeft" ? -1 : 1));
      } else if (
        !event.repeat &&
        (event.key.toLowerCase() === "f" ||
          (event.key === " " &&
            !(
              event.target instanceof Element &&
              event.target.closest("button,a")
            )))
      ) {
        event.preventDefault();
        setFlipped((previous) => !previous);
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [index, select]);

  return (
    <section className="projects-room" aria-label="Projects">
      <header className="flex flex-wrap items-center justify-between gap-3 mx-auto max-w-5xl mb-5">
        <div>
          <p className="kicker">02 · Work</p>
          <h1>Featured projects</h1>
        </div>
        <button className="outline-action" onClick={exitSection}>
          Close ✕
        </button>
      </header>
      <div className="project-choices">
        {projectsData.map((item, i) => (
          <button
            key={item.id}
            aria-pressed={index === i}
            onClick={() => select(i)}
          >
            {item.shortTitle}
          </button>
        ))}
      </div>
      <ProjectCard
        project={project}
        flipped={flipped}
        onDetails={() => {
          dialog.current?.showModal();
          dialog.current?.scrollTo(0, 0);
        }}
      />
      <footer className="flex flex-wrap items-center justify-center gap-3 mt-5">
        <button
          aria-label="Previous Project"
          className="outline-action"
          onClick={() => select(index - 1)}
        >
          ←
        </button>
        <span aria-live="polite" className="font-mono text-sm">
          {index + 1} / {total}
          <span className="sr-only"> {project.title}</span>
        </span>
        <button
          aria-label="Next Project"
          className="outline-action"
          onClick={() => select(index + 1)}
        >
          →
        </button>
        <button className="outline-action" onClick={() => setFlipped(!flipped)}>
          {flipped ? "View overview" : "How I built it"} ↻
        </button>
        <button
          className="outline-action"
          onClick={() =>
            openContactWithPrefill({
              subject: `Project discussion: ${project.title}`,
            })
          }
        >
          Discuss project ↗
        </button>
      </footer>
      <dialog
        ref={dialog}
        aria-labelledby="blueprint-title"
        className="m-auto w-[min(94vw,880px)] max-h-[90dvh] overflow-y-auto overscroll-contain rounded-2xl bg-[#262628] text-white border border-white/15 p-4 sm:p-8 backdrop:bg-black/80"
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 rounded-full bg-[#99999b] " />
              <span className="font-mono text-sm text-[#dedee0] tracking-wider uppercase">
                {project.category} · {project.status}
              </span>
            </div>
            <h3
              id="blueprint-title"
              className="text-2xl md:text-3xl font-extrabold"
            >
              {project.title}
            </h3>
            <p className="text-sm text-[#c8c8ca] mt-1">{project.subtitle}</p>
          </div>

          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label="Close project details"
            className="shrink-0 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center font-bold text-lg cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Prototype Disclaimer Alert if present */}
        {project.prototypeDisclaimer && (
          <div className="mb-6 p-4 rounded-2xl bg-neutral-500/10 border border-neutral-500/30 text-neutral-200 text-sm leading-relaxed flex items-start gap-3">
            <div>
              <strong className="block font-mono font-bold uppercase mb-0.5">
                Prototype scope
              </strong>
              {project.prototypeDisclaimer}
            </div>
          </div>
        )}

        {/* Problem & Approach */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
            <h4 className="font-mono text-sm font-bold text-[#ceced0] tracking-wider uppercase mb-2">
              Problem
            </h4>
            <p className="text-sm text-[#d7d7d9] leading-relaxed">
              {project.problem}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
            <h4 className="font-mono text-sm font-bold text-[#ceced0] tracking-wider uppercase mb-2">
              My approach
            </h4>
            <p className="text-sm text-[#d7d7d9] leading-relaxed">
              {project.approach}
            </p>
          </div>
        </div>

        {/* Architecture Flow Diagram */}
        <div className="mb-6 p-5 rounded-2xl bg-[#1e1e20] border border-[#dedee0]/20 shadow-inner">
          <h4 className="font-mono text-sm font-bold text-[#dedee0] tracking-wider uppercase mb-4 flex items-center gap-2">
            <span>SYSTEM DESIGN</span>
            <span className="w-2 h-2 rounded-full bg-[#dedee0] " />
          </h4>

          <div className="space-y-3">
            {project.architecture.map((step, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-white/5"
              >
                <span className="w-6 h-6 rounded-full bg-[#dedee0]/20 text-[#dedee0] border border-[#dedee0]/40 font-mono text-sm font-bold flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <span className="text-sm text-[#e8e8ea] font-mono leading-relaxed">
                  {step}
                </span>
              </div>
            ))}
          </div>
        </div>

        {project.detailedWalkthrough && (
          <div className="mb-6">
            <h4 className="text-sm uppercase font-bold text-[#dedee0] mb-2">
              How it works
            </h4>
            <div className="text-sm space-y-2">
              {project.detailedWalkthrough.technicalFlow.map((step) => (
                <p key={step}>{step}</p>
              ))}
            </div>
          </div>
        )}
        {project.detailedWalkthrough && (
          <div className="mb-6 p-5 rounded-2xl bg-white/5 border border-white/10">
            <h4 className="font-mono text-sm font-bold text-[#ceced0] tracking-wider uppercase mb-3">
              Design decisions
            </h4>
            <ul className="space-y-2 text-sm text-[#c8c8ca]">
              {project.detailedWalkthrough.keyDecisions.map((decision, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-[#dedee0] font-bold">✓</span>
                  <span>{decision}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Modal Bottom Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10">
          <div className="flex flex-wrap items-center gap-3">
            <DemoLink url={project.demoUrl} />
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-mono text-sm font-medium transition-colors"
              >
                GitHub Repository ↗
              </a>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              const projTitle = project.title;
              dialog.current?.close();
              openContactWithPrefill({
                subject: `Discussion regarding ${projTitle}`,
              });
            }}
            className="px-5 py-2.5 rounded-full bg-[#dedee0] text-[#272729] font-mono text-sm font-bold tracking-wider hover:brightness-110 transition-all cursor-pointer shadow-sm"
          >
            Discuss {project.title} with Vishesh ✉
          </button>
        </div>
      </dialog>
    </section>
  );
}

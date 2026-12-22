"use client";
import ProjectActions from "./projects/ProjectActions";
import { useState, useEffect, useRef } from "react";
import {
  ArrowUpRight,
  Layers,
  Plus,
  Download,
  PanelsTopLeft,
  LayoutGrid,
  Search,
  X,
} from "lucide-react";
import {
  experienceData,
  projectsData,
  technicalSkills,
  personalInfo,
} from "@/lib/data";
import { useWorld } from "@/lib/WorldContext";
import ProfileIntro from "./hero/ProfileIntro";
import ProjectIndex from "./projects/ProjectIndex";
import ProjectExample from "./projects/ProjectExample";
import ContactDock from "./motion/ContactDock";
import ProjectStories from "./projects/ProjectStories";
import { motion } from "motion/react";
import { useStill } from "./motion/useStill";

const views = [
  ["Live demos", PanelsTopLeft],
  ["Grid", LayoutGrid],
  ["Stories", Layers],
] as const;

function Work() {
  const { portfolio } = useWorld();
  const [view, setView] = useState<(typeof views)[number][0]>("Live demos");
  const still = useStill();
  return (
    <section
      className="chapter exhibit"
      id="work"
      data-name="projects"
      aria-labelledby="work-heading"
    >
      <div className="section-label caption">
        01 <i /> Projects
      </div>
      <div className="work-heading">
        <h2 id="work-heading">
          Selected work<span>.</span>
        </h2>
        <div className="view-options" role="group" aria-label="Project view">
          {views.map(([name, Icon]) => (
            <button
              key={name}
              aria-pressed={view === name}
              onClick={() => setView(name)}
            >
              {view === name && (
                <motion.i
                  className="view-pill"
                  aria-hidden="true"
                  layoutId={still ? undefined : "work-view"}
                  transition={{ type: "spring", stiffness: 480, damping: 38 }}
                />
              )}
              <Icon size={16} />
              {name}
            </button>
          ))}
        </div>
      </div>
      {view === "Grid" && <ProjectIndex />}
      {view === "Stories" && <ProjectStories />}
      <div className="deck" hidden={view !== "Live demos"}>
        {projectsData.map((project, i) => (
          <article
            key={project.id}
            className="work-card"
            style={{ top: `calc(var(--bar) + ${18 + i * 12}px)` }}
          >
            <div className="work-face">
              <div className="exhibit-copy">
                <p className="caption">
                  <span>0{i + 1}</span> / {project.category}
                </p>
                <h3>{project.shortTitle}</h3>
                <p>{portfolio.copy[project.id]}</p>
                {project.prototypeDisclaimer && (
                  <small>{project.prototypeDisclaimer}</small>
                )}
                <ul className="stack">
                  {project.tags.slice(0, 4).map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
                <ProjectActions project={project} />
              </div>
              <div
                className="demo-frame"
                onPointerMove={(e) => {
                  if (e.pointerType !== "mouse") return;
                  const holder = e.currentTarget,
                    rect = holder.getBoundingClientRect();
                  const x = (e.clientX - rect.left) / rect.width,
                    y = (e.clientY - rect.top) / rect.height;
                  holder.style.setProperty("--rx", `${(0.5 - y) * 8}deg`);
                  holder.style.setProperty("--ry", `${(x - 0.5) * 10}deg`);
                }}
                onPointerLeave={(e) => {
                  e.currentTarget.style.removeProperty("--rx");
                  e.currentTarget.style.removeProperty("--ry");
                }}
              >
                <ProjectExample id={project.id} />
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Timeline() {
  const [active, setActive] = useState(0);
  const { enterSection, openProjectDetail } = useWorld();
  return (
    <section className="chapter career" id="profile" data-name="experience">
      <div className="section-label caption">
        02 <i /> Experience
      </div>
      <div className="split">
        <div className="profile">
          <h2>
            Internships<span>.</span>
          </h2>
          <p>
            I’ve worked on document search, predictive models and data pipelines
            during three internships.
          </p>
          <button className="text-action" onClick={() => enterSection("about")}>
            More about me <ArrowUpRight size={16} />
          </button>
        </div>
        <div className="timeline">
          {experienceData.map((job, i) => {
            const related = projectsData.find((p) => p.id === job.projectId);
            return (
              <article key={job.company}>
                <button
                  className="job-toggle"
                  aria-expanded={active === i}
                  onClick={() => {
                    setActive(active === i ? -1 : i);
                  }}
                >
                  <span>{job.period}</span>
                  <strong>{job.company}</strong>
                  <Plus aria-hidden="true" />
                </button>
                {active === i && (
                  <div>
                    <p>{job.role}</p>
                    <ul>
                      {job.contributions.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                    <div className="job-skills">
                      {job.skills.map((skill, n) => (
                        <span
                          key={skill}
                          style={{ animationDelay: `${n * 45}ms` }}
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                    {related && (
                      <button
                        className="text-action"
                        onClick={() => openProjectDetail(related.id)}
                      >
                        View {related.shortTitle} <ArrowUpRight size={16} />
                      </button>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Skills() {
  const [selected, setSelected] = useState(1);
  const search = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const matches = term
    ? technicalSkills.flatMap((group) =>
        group.skills.filter((skill) =>
          `${group.category} ${skill.name} ${skill.desc}`
            .toLowerCase()
            .includes(term),
        ),
      )
    : technicalSkills[selected].skills;
  const { enterSection } = useWorld();
  return (
    <section className="chapter capabilities" id="toolkit" data-name="skills">
      <div className="section-label caption">
        03 <i /> Technical skills
      </div>
      <div className="split">
        <div>
          <h2>
            Toolkit<span>.</span>
          </h2>
          <div className="skill-search">
            <Search size={17} aria-hidden="true" />
            <input
              ref={search}
              type="search"
              placeholder="Search all skills"
              aria-label="Search all skills"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            {query && (
              <button
                aria-label="Clear skill search"
                onClick={() => {
                  setQuery("");
                  search.current?.focus();
                }}
              >
                <X size={16} />
              </button>
            )}
          </div>
          <div className="skill-list">
            {technicalSkills.map((g, i) => (
              <button
                key={g.category}
                aria-pressed={!term && selected === i}
                onClick={() => {
                  setQuery("");
                  setSelected(i);
                }}
              >
                {g.category}
                <ArrowUpRight size={19} />
              </button>
            ))}
          </div>
          <button className="text-action" onClick={() => enterSection("tree")}>
            Open skill tree <ArrowUpRight size={16} />
          </button>
        </div>
        <div className="diagram">
          <p role="status" className={term ? "caption match-count" : "sr-only"}>
            {term
              ? matches.length === 0
                ? "No matches. Try Python or React."
                : `${matches.length} ${matches.length === 1 ? "match" : "matches"}`
              : technicalSkills[selected].category}
          </p>
          {matches.map((skill, i) => (
            <div
              key={skill.name}
              className="satellite"
              style={{ animationDelay: `${Math.min(i, 5) * 45}ms` }}
            >
              <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              <strong>{skill.name}</strong>
              <p>{skill.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
export default function Exhibition({ onAsk }: { onAsk: () => void }) {
  const { enterSection, portfolio, state } = useWorld();
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let release: (() => void) | undefined;
    let active = true;
    async function sync() {
      if (motion.matches) {
        release?.();
        release = undefined;
        return;
      }
      try {
        const { startMotion } = await import("@/lib/exhibitionMotion");
        if (active && !motion.matches && !release) release = startMotion();
      } catch {
        /* Native scroll and the full page stay usable without the animation chunk. */
      }
    }
    void sync();
    motion.addEventListener("change", sync);
    return () => {
      active = false;
      motion.removeEventListener("change", sync);
      release?.();
    };
  }, []);
  useEffect(() => {
    if (
      !portfolio.analytics ||
      state.activeSection ||
      navigator.doNotTrack === "1"
    )
      return;
    const timers = new Map<Element, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          window.clearTimeout(timers.get(target));
          if (isIntersecting)
            timers.set(
              target,
              window.setTimeout(() => {
                void fetch("/api/portfolio", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    action: "view",
                    section: (target as HTMLElement).dataset.name,
                  }),
                }).catch(() => {});
              }, 450),
            );
        }
      },
      { rootMargin: "-20% 0px -20% 0px" },
    );
    document
      .querySelectorAll("[data-name]")
      .forEach((el) => observer.observe(el));
    return () => {
      observer.disconnect();
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [portfolio.analytics, state.activeSection]);
  return (
    <>
      <ProfileIntro />
      <Work />
      <Timeline />
      <Skills />
      <footer className="chapter finale" id="connect" data-name="end">
        <div className="section-label caption">
          04 <i /> Contact
        </div>
        <h2>
          Let’s talk<span>.</span>
        </h2>
        <a className="email" href={`mailto:${personalInfo.email}`}>
          {personalInfo.email}
        </a>
        <div className="actions">
          <button className="pearl" onClick={() => enterSection("contact")}>
            Write a message <ArrowUpRight size={18} />
          </button>
          <a download className="text-action" href={personalInfo.resumePath}>
            Resume <Download size={16} />
          </a>
        </div>
        <ContactDock onAsk={onAsk} />
      </footer>
    </>
  );
}

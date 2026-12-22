"use client";

import { useWorld } from "@/lib/WorldContext";

import { experienceData, personalInfo } from "@/lib/data";
import { cn } from "@/lib/utils";

export default function ExperienceRoom() {
  const { exitSection, state, openProjectDetail } = useWorld();
  const isNight = state.theme === "night";

  return (
    <div
      className={cn(
        "min-h-screen w-full flex flex-col justify-between pt-24 sm:pt-28 pb-12 px-4 sm:px-8 md:px-12 transition-colors duration-700 overflow-y-auto",
        "bg-[var(--bg-color)] text-[var(--text-primary)]",
      )}
    >
      {/* Top Header */}
      <header className="relative z-20 w-full flex items-center justify-between pb-6 border-b border-current/10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-6 h-px bg-[var(--accent)]" />
            <span className="font-semibold text-xs tracking-[0.15em] text-[var(--link)] uppercase">
              05 · Experience
            </span>
          </div>
          <h1 className="text-3xl md:text-5xl font-semibold tracking-tight">
            Work experience
          </h1>
        </div>

        <button
          type="button"
          onClick={exitSection}
          className="px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 font-mono text-xs tracking-wider flex items-center gap-2 transition-all hover:border-[#dedee0] shadow-sm cursor-pointer"
        >
          <span>Close</span>
          <span>✕</span>
        </button>
      </header>

      {/* Main Experience Cards */}
      <div className="relative z-20 flex-1 my-8 max-w-4xl mx-auto w-full flex flex-col gap-8">
        {experienceData.map(({ projectId, ...exp }, idx) => (
          <article
            key={idx}
            className={cn(
              "p-6 sm:p-8 rounded-2xl border shadow-sm  relative overflow-hidden transition-all duration-300 hover:border-[#dedee0]/40",
              "bg-[var(--surface-color)] border-[var(--border-color)]",
            )}
          >
            {/* Top accent badge */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-current/10">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-xs font-bold text-[var(--link)] uppercase">
                    {exp.company}
                  </span>
                  <span className="opacity-40">•</span>
                  <span className="font-mono text-xs opacity-75">
                    {exp.location}
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-semibold">
                  {exp.role}
                </h2>
              </div>

              <div className="flex items-center gap-2 font-mono text-xs">
                <span className="px-3 py-1 rounded-full bg-[#dedee0]/10 text-[var(--link)] border border-[#dedee0]/20 font-bold">
                  {exp.period}
                </span>
              </div>
            </div>

            {/* Bullet points */}
            <ul className="space-y-2.5 mb-6 text-xs sm:text-sm leading-relaxed opacity-85">
              {exp.contributions.map((c, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="text-[var(--link)] font-bold mt-1">▹</span>
                  <span>{c}</span>
                </li>
              ))}
            </ul>

            {projectId && (
              <button
                className="mb-5 text-sm font-semibold text-[var(--link)] hover:underline"
                onClick={() => openProjectDetail(projectId)}
              >
                Explore the study assistant ↗
              </button>
            )}
            {/* Tech Badges */}
            <div className="flex flex-wrap gap-1.5 pt-3 border-t border-current/10">
              {exp.skills.map((s, i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 rounded-md font-mono text-[11px] bg-current/5 border border-current/10 font-medium"
                >
                  {s}
                </span>
              ))}
            </div>
          </article>
        ))}

        {/* Academic Foundation Note */}
        <div
          className={cn(
            "p-6 rounded-2xl border text-center font-mono text-xs",
            isNight
              ? "bg-white/5 border-white/10"
              : "bg-white border-[#d7d7d9]",
          )}
        >
          <span className="font-bold text-[var(--link)] block mb-1">
            ACADEMIC FOUNDATION // B.TECH COMPUTER SCIENCE & ENGINEERING
          </span>
          <span className="opacity-75">
            {personalInfo.education} · {personalInfo.studyPeriod} · CGPA{" "}
            {personalInfo.cgpa}
          </span>
        </div>
      </div>

      {/* Footer */}
      <footer className="relative z-20 w-full pt-6 border-t border-current/10 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs opacity-75">
        <div>Vishesh Singh · Internships</div>
        <div className="flex items-center gap-4">
          <a
            href={personalInfo.resumePath}
            download
            type="application/pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[var(--link)] transition-colors"
          >
            Resume
          </a>
        </div>
      </footer>
    </div>
  );
}

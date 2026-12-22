"use client";

import { useWorld } from "@/lib/WorldContext";
import { useState } from "react";
import { technicalSkills } from "@/lib/data";
import { cn } from "@/lib/utils";

export default function SkillsRoom() {
  const { exitSection, state, openProjectDetail } = useWorld();
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const isNight = state.theme === "night";

  const filteredCategories =
    selectedCategory === "all"
      ? technicalSkills
      : technicalSkills.filter((c) => c.category === selectedCategory);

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
              04 · Skills
            </span>
          </div>
          <h1 className="text-3xl md:text-5xl font-semibold tracking-tight">
            Skills & tools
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

      {/* Filter Category Pills */}
      <nav
        aria-label="Skills Category Filters"
        className="relative z-20 flex flex-wrap gap-2 py-4 max-w-5xl mx-auto w-full"
      >
        <button
          type="button"
          aria-pressed={selectedCategory === "all"}
          onClick={() => setSelectedCategory("all")}
          className={cn(
            "px-4 py-1.5 rounded-full font-mono text-xs tracking-wider transition-all cursor-pointer border",
            selectedCategory === "all"
              ? "bg-[var(--text-primary)] text-[var(--bg-color)] border-[#dedee0] font-bold shadow-sm"
              : isNight
                ? "bg-white/5 border-white/10 text-white/70 hover:border-white/30"
                : "bg-black/5 border-black/10 text-[#454547] hover:border-black/30",
          )}
        >
          All Domains ({technicalSkills.length})
        </button>

        {technicalSkills.map((c) => (
          <button
            key={c.category}
            type="button"
            aria-pressed={selectedCategory === c.category}
            onClick={() => setSelectedCategory(c.category)}
            className={cn(
              "px-4 py-1.5 rounded-full font-mono text-xs tracking-wider transition-all cursor-pointer border",
              selectedCategory === c.category
                ? "bg-[var(--text-primary)] text-[var(--bg-color)] border-[#dedee0] font-bold shadow-sm"
                : isNight
                  ? "bg-white/5 border-white/10 text-white/70 hover:border-white/30"
                  : "bg-black/5 border-black/10 text-[#454547] hover:border-black/30",
            )}
          >
            {c.category}
          </button>
        ))}
      </nav>

      {/* Main Skills Matrix */}
      <div className="relative z-20 flex-1 my-6 max-w-5xl mx-auto w-full grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        {filteredCategories.map((cat) => (
          <div
            key={cat.category}
            className={cn(
              "p-6 sm:p-7 rounded-2xl border shadow-sm  transition-all duration-300",
              "bg-[var(--surface-color)] border-[var(--border-color)]",
            )}
          >
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-current/10">
              <h2 className="text-lg sm:text-xl font-bold flex items-center gap-2">
                <span className="text-[var(--link)]">✦</span>
                {cat.category}
              </h2>
              <span className="shrink-0 whitespace-nowrap font-mono text-[11px] opacity-70 uppercase">
                {cat.skills.length} skills
              </span>
            </div>

            <div className="space-y-3">
              {cat.skills.map((skill) => (
                <div
                  key={skill.name}
                  className={cn(
                    "p-3 rounded-2xl border flex items-center justify-between gap-3 transition-colors",
                    isNight
                      ? "bg-white/5 border-white/5 hover:border-[#dedee0]/30"
                      : "bg-[#f5f5f7] border-[#d7d7d9] hover:border-[#676769]/40",
                  )}
                >
                  <div>
                    <div className="font-bold text-sm text-[var(--link)]">
                      {skill.name}
                    </div>
                    <div className="text-xs opacity-75 mt-0.5">
                      {skill.desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-center gap-3 mb-6 flex-wrap">
        <button
          className="guide-link"
          onClick={() => openProjectDetail("studyassistant")}
        >
          See FAISS in the study assistant ↗
        </button>
        <button
          className="guide-link"
          onClick={() => openProjectDetail("habitflow")}
        >
          See MongoDB in HabitFlow ↗
        </button>
      </div>
      <footer className="relative z-20 w-full pt-6 border-t border-current/10 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs opacity-75">
        <div>Vishesh Singh · Technical skills</div>
        <button
          type="button"
          onClick={() => exitSection()}
          className="hover:text-[var(--link)] transition-colors cursor-pointer"
        >
          Close section
        </button>
      </footer>
    </div>
  );
}

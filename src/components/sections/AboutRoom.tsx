"use client";

import { useWorld } from "@/lib/WorldContext";
import { useState, useEffect } from "react";
import { personalInfo } from "@/lib/data";
import { cn } from "@/lib/utils";

export default function AboutRoom() {
  const { portfolio, exitSection, state, enterSection } = useWorld();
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
              01 · About
            </span>
          </div>
          <h1 className="text-3xl md:text-5xl font-semibold tracking-tight">
            About Vishesh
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

      {/* Main Content Grid */}
      <div className="relative z-20 flex-1 my-8 max-w-5xl mx-auto w-full grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        <div className="md:col-span-5 flex flex-col items-center gap-6">
          <div
            className={cn(
              "w-full p-6 rounded-2xl border  shadow-sm text-sm leading-relaxed",
              isNight
                ? "bg-white/5 border-white/10"
                : "bg-white border-[#d7d7d9]",
            )}
          >
            <div className="space-y-5">
              <p className="caption status">
                <i aria-hidden="true" />
                {portfolio.copy.availability}
              </p>
              <div>
                <span className="text-[var(--text-secondary)] block uppercase text-xs tracking-wider mb-1">
                  Location
                </span>
                <span className="font-semibold">{personalInfo.location}</span>
              </div>
              <div>
                <span className="text-[var(--text-secondary)] block uppercase text-xs tracking-wider mb-1">
                  Education
                </span>
                <span className="font-semibold">
                  {personalInfo.education} · {personalInfo.studyPeriod}
                </span>
              </div>
              <div>
                <span className="text-[var(--text-secondary)] block uppercase text-xs tracking-wider mb-1">
                  Focus
                </span>
                <span className="font-semibold text-[var(--link)]">
                  Full-Stack Systems · Generative AI (RAG) · IoT Telemetry
                </span>
              </div>
            </div>
          </div>
          <Activity />
        </div>

        {/* Right Column: Narrative, Pillars & Philosophy */}
        <div className="md:col-span-7 flex flex-col gap-6">
          <div
            className={cn(
              "p-6 sm:p-8 rounded-2xl border shadow-sm ",
              "bg-[var(--surface-color)] border-[var(--border-color)]",
            )}
          >
            <h2 className="text-2xl font-bold mb-4">
              From study notes to searchable answers
            </h2>
            <p className="text-sm opacity-80 leading-relaxed mb-4">
              At Celebal Technologies, I worked on a study assistant that
              retrieves relevant passages before answering a question.
            </p>
            <p className="text-sm opacity-80 leading-relaxed mb-6">
              One design choice was what to do when a document lacks an answer.
              I added a fallback that tells the reader when the retrieved
              material is insufficient.
            </p>

            {/* Core Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
              {[
                {
                  title: "RAG & LLM Systems",
                  desc: "LangChain, FAISS vector search, and grounded prompts",
                },
                {
                  title: "Full-Stack Web",
                  desc: "Next.js, React 19, FastAPI, Node.js, and MongoDB",
                },
                {
                  title: "Concurrency",
                  desc: "Locking, race-condition prevention, and clean APIs",
                },
                {
                  title: "Computer science",
                  desc: "DSA in C++, OOP design patterns, and DBMS internals",
                },
              ].map((p, idx) => (
                <div
                  key={idx}
                  className={cn(
                    "p-3.5 rounded-xl border text-xs",
                    isNight
                      ? "bg-white/5 border-white/10"
                      : "bg-[#f5f5f7] border-[#d7d7d9]",
                  )}
                >
                  <div className="font-bold text-[var(--link)] mb-1">
                    {p.title}
                  </div>
                  <div className="opacity-75 text-[11px] leading-snug">
                    {p.desc}
                  </div>
                </div>
              ))}
            </div>

            {/* Engineering Manifesto */}
            <div
              className={cn(
                "p-5 rounded-2xl border text-xs font-mono leading-relaxed",
                isNight
                  ? "bg-[#1e1e20] border-[#dedee0]/20"
                  : "bg-[#eeeef0]/50 border-[#cacacc]",
              )}
            >
              <span className="font-bold text-[var(--link)] block mb-2 uppercase">
                How I work
              </span>
              <ul className="space-y-1 opacity-80">
                <li>1. Understand the problem before writing abstractions.</li>
                <li>
                  2. Ground model answers and make system limits explicit.
                </li>
                <li>
                  3. Prevent collisions at the database layer, not just the
                  client.
                </li>
                <li>
                  4. Value speed, accessibility, and delightful user feedback.
                </li>
              </ul>
            </div>

            {/* Quick Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 mt-6 pt-4 border-t border-current/10">
              <button
                type="button"
                onClick={() => enterSection("projects")}
                className="px-4 py-2 rounded-xl bg-[var(--text-primary)] text-[var(--bg-color)] font-mono text-xs font-bold transition-all shadow-md cursor-pointer hover:brightness-110"
              >
                View projects →
              </button>
              <button
                type="button"
                onClick={() => enterSection("experience")}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 font-mono text-xs font-semibold transition-all cursor-pointer"
              >
                View experience →
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="relative z-20 w-full pt-6 border-t border-current/10 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs opacity-75">
        <div>Vishesh Singh · About</div>
        <div>PIET Computer Science Engineering</div>
      </footer>
    </div>
  );
}

function Activity() {
  const [stats, setStats] = useState<{
    repos: number;
    languages: number;
    stars: number;
  } | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/activity", { signal: controller.signal })
      .then(async (r) => {
        if (r.ok) setStats(await r.json());
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  return (
    <section className="w-full px-4 text-sm">
      <h2 className="font-semibold mb-2">
        {stats ? "Public GitHub activity" : "Coding profiles"}
      </h2>
      {stats && (
        <>
          <p>
            {stats.repos} repositories · {stats.languages} primary languages ·{" "}
            {stats.stars} stars
          </p>
          {stats.repos === 100 && <p>Latest 100 repositories by push date</p>}
        </>
      )}
      <div className="flex gap-6 mt-3 underline underline-offset-4">
        <a href={personalInfo.github} target="_blank" rel="noreferrer">
          GitHub ↗
        </a>
        <a href={personalInfo.leetcode} target="_blank" rel="noreferrer">
          LeetCode ↗
        </a>
      </div>
    </section>
  );
}

"use client";

import { useState } from "react";
import { useWorld } from "@/lib/WorldContext";
import { treeData } from "@/lib/data";
import { cn } from "@/lib/utils";

export default function ProjectTree() {
  const { exitSection, openProjectDetail, state } = useWorld();
  const [selectedBranch, setSelectedBranch] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"tree" | "list">(() =>
    window.matchMedia("(max-width: 700px)").matches ? "list" : "tree",
  );
  const isNight = state.theme === "night";

  const filteredBranches =
    selectedBranch === "all"
      ? treeData
      : treeData.filter((b) => b.id === selectedBranch);

  return (
    <div
      className={cn(
        "min-h-screen w-full flex flex-col justify-between pt-24 sm:pt-28 pb-12 px-4 sm:px-8 md:px-12 transition-colors duration-700 overflow-y-auto",
        "bg-[var(--bg-color)] text-[var(--text-primary)]",
      )}
    >
      {/* Background Tech Foliage Grid */}
      <div
        className="fixed inset-0 pointer-events-none opacity-20"
        style={{
          backgroundImage: isNight
            ? "radial-gradient(#dedee0 1px, transparent 1px), linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px)"
            : "radial-gradient(#515153 1px, transparent 1px), linear-gradient(to right, rgba(0,0,0,0.03) 1px, transparent 1px)",
          backgroundSize: "60px 60px, 120px 100%",
        }}
      />

      {/* Top Header Controls */}
      <header className="relative z-20 w-full flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-current/10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-6 h-px bg-[var(--accent)]" />
            <span className="font-semibold text-xs tracking-[0.15em] text-[var(--link)] uppercase">
              03 · Explorer
            </span>
          </div>
          <h1 className="text-3xl md:text-5xl font-semibold tracking-tight">
            Project & skill tree
          </h1>
          <p className="text-sm md:text-base opacity-75 mt-1 max-w-xl">
            Choose a branch to see the skills behind each project.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Mode Switcher */}
          <div
            className={cn(
              "flex items-center rounded-full p-1 border font-mono text-xs",
              isNight
                ? "bg-white/5 border-white/10"
                : "bg-black/5 border-black/10",
            )}
          >
            <button
              type="button"
              onClick={() => {
                setSelectedBranch("all");
                setViewMode("tree");
              }}
              aria-pressed={viewMode === "tree"}
              className={cn(
                "px-3 py-1.5 rounded-full transition-all cursor-pointer font-bold",
                viewMode === "tree"
                  ? "bg-[var(--text-primary)] text-[var(--bg-color)] shadow-md"
                  : "opacity-60 hover:opacity-100",
              )}
            >
              Tree view
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-pressed={viewMode === "list"}
              className={cn(
                "px-3 py-1.5 rounded-full transition-all cursor-pointer font-bold",
                viewMode === "list"
                  ? "bg-[var(--text-primary)] text-[var(--bg-color)] shadow-md"
                  : "opacity-60 hover:opacity-100",
              )}
            >
              List view
            </button>
          </div>

          {/* Return to Road Button */}
          <button
            type="button"
            onClick={exitSection}
            className="px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 font-mono text-xs tracking-wider flex items-center gap-2 transition-all hover:border-[#dedee0] shadow-sm cursor-pointer"
          >
            <span>Close</span>
            <span>✕</span>
          </button>
        </div>
      </header>

      {/* Category Filter Pills */}
      <nav
        aria-label="Branch Filters"
        className="relative z-20 flex flex-wrap gap-2 py-4"
      >
        <button
          type="button"
          onClick={() => setSelectedBranch("all")}
          aria-pressed={selectedBranch === "all"}
          className={cn(
            "px-3.5 py-1.5 rounded-full font-mono text-xs tracking-wide transition-all cursor-pointer border",
            selectedBranch === "all"
              ? "bg-[var(--text-primary)] text-[var(--bg-color)] border-[#dedee0] font-bold shadow-sm"
              : isNight
                ? "bg-white/5 text-white/70 border-white/10 hover:border-white/30"
                : "bg-black/5 text-[#454547] border-black/10 hover:border-black/30",
          )}
        >
          All Branches ({treeData.length})
        </button>
        {treeData.map((branch) => (
          <button
            key={branch.id}
            type="button"
            onClick={() => {
              setSelectedBranch(branch.id);
              setViewMode("list");
            }}
            aria-pressed={selectedBranch === branch.id}
            className={cn(
              "px-3.5 py-1.5 rounded-full font-mono text-xs tracking-wide transition-all cursor-pointer border flex items-center gap-2",
              selectedBranch === branch.id
                ? "bg-[var(--text-primary)] text-[var(--bg-color)] border-[#dedee0] font-bold shadow-sm"
                : isNight
                  ? "bg-white/5 text-white/70 border-white/10 hover:border-white/30"
                  : "bg-black/5 text-[#454547] border-black/10 hover:border-black/30",
            )}
          >
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: branch.color }}
            />
            <span>{branch.name}</span>
          </button>
        ))}
      </nav>

      {/* Main Content Area */}
      <div className="relative z-20 flex-1 my-4 flex flex-col justify-center">
        {viewMode === "tree" ? (
          <div className="relative w-full max-w-6xl mx-auto rounded-2xl border border-current/10 p-6 md:p-8  overflow-hidden shadow-sm">
            {/* Organic Interactive Tree Diagram */}
            <div className="relative w-full min-h-[580px] flex flex-col items-center justify-between">
              {/* Crown / Leaves: Specialized Application Branches */}
              <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {treeData
                  .filter((b) => b.id !== "core-trunk")
                  .map((branch) => (
                    <div
                      key={branch.id}
                      className={cn(
                        "rounded-2xl border p-4.5 transition-all duration-300 flex flex-col justify-between shadow-sm",
                        isNight
                          ? "bg-[#2d2d2f]/90 border-white/10"
                          : "bg-white/90 border-[#d7d7d9]",
                        selectedBranch === branch.id || selectedBranch === "all"
                          ? "opacity-100 scale-100"
                          : "opacity-35 scale-95",
                      )}
                      style={{ borderTop: `4px solid ${branch.color}` }}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="font-mono text-[10px] tracking-wider uppercase opacity-60">
                            {branch.category}
                          </span>
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: branch.color }}
                          />
                        </div>
                        <h2 className="font-bold text-base md:text-lg mb-1 leading-snug">
                          {branch.name}
                        </h2>
                        <p className="text-xs opacity-75 mb-3 leading-relaxed">
                          {branch.description}
                        </p>
                      </div>

                      {/* Nodes in this branch */}
                      <div className="flex flex-col gap-2 pt-2 border-t border-current/10">
                        {branch.nodes.map((node) => {
                          const isProj = node.type === "project";
                          return (
                            <div
                              key={node.id}
                              className={cn(
                                "p-2.5 rounded-xl border text-xs transition-all flex flex-col gap-1.5",
                                isProj
                                  ? isNight
                                    ? "bg-[#dedee0]/10 border-[#dedee0]/40 hover:bg-[#dedee0]/20 hover:scale-[1.02] shadow-sm"
                                    : "bg-[#eeeef0] border-[#9f9fa1] hover:bg-[#e8e8ea] hover:scale-[1.02]"
                                  : isNight
                                    ? "bg-white/5 border-white/10 hover:border-white/30"
                                    : "bg-[#f5f5f7] border-[#d7d7d9] hover:border-[#98989a]",
                              )}
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className="font-bold flex items-center gap-1.5">
                                  {isProj && (
                                    <span className="text-[var(--link)]">
                                      ★
                                    </span>
                                  )}
                                  {node.title}
                                </span>
                                <span
                                  className={cn(
                                    "font-mono text-[9px] uppercase px-1.5 py-0.5 rounded-full font-bold",
                                    isProj
                                      ? "bg-[var(--text-primary)] text-[var(--bg-color)]"
                                      : "bg-current/10",
                                  )}
                                >
                                  {node.type}
                                </span>
                              </div>

                              <p className="text-[11px] opacity-75">
                                {node.details}
                              </p>

                              {node.projectId && (
                                <button
                                  className="guide-link"
                                  onClick={() =>
                                    openProjectDetail(node.projectId!)
                                  }
                                >
                                  View {node.title} ↗
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
              </div>

              {/* Connecting Tree Canopy Trunk (SVG Vector) */}
              <div className="w-full h-24 relative flex items-center justify-center my-2 pointer-events-none">
                <svg
                  viewBox="0 0 800 100"
                  className="w-full h-full overflow-visible"
                >
                  <defs>
                    <linearGradient
                      id="trunkGrad"
                      x1="0%"
                      y1="100%"
                      x2="0%"
                      y2="0%"
                    >
                      <stop offset="0%" stopColor="#dedee0" stopOpacity="0.8" />
                      <stop
                        offset="100%"
                        stopColor="#ceced0"
                        stopOpacity="0.4"
                      />
                    </linearGradient>
                  </defs>
                  {/* Central Stem */}
                  <path
                    d="M 400 100 L 400 50"
                    stroke="url(#trunkGrad)"
                    strokeWidth="8"
                    strokeLinecap="round"
                  />
                  {/* Branch Splines */}
                  <path
                    d="M 400 50 Q 300 30 100 0"
                    stroke="#9a9a9c"
                    strokeWidth="3.5"
                    fill="none"
                    strokeDasharray="6 4"
                  />
                  <path
                    d="M 400 50 Q 350 20 300 0"
                    stroke="#ceced0"
                    strokeWidth="3.5"
                    fill="none"
                    strokeDasharray="6 4"
                  />
                  <path
                    d="M 400 50 Q 450 20 500 0"
                    stroke="#9d9d9f"
                    strokeWidth="3.5"
                    fill="none"
                    strokeDasharray="6 4"
                  />
                  <path
                    d="M 400 50 Q 500 30 700 0"
                    stroke="#98989a"
                    strokeWidth="3.5"
                    fill="none"
                    strokeDasharray="6 4"
                  />
                </svg>
              </div>

              {/* Trunk Foundation: Core Software Engineering */}
              {(() => {
                const trunk = treeData.find((b) => b.id === "core-trunk")!;
                return (
                  <div
                    className={cn(
                      "w-full max-w-2xl rounded-2xl border p-5 transition-all text-center flex flex-col items-center shadow-sm",
                      isNight
                        ? "bg-[#2a2a2c] border-[#dedee0]/40 shadow-sm"
                        : "bg-white border-[#929294] shadow-[0_15px_30px_rgba(38,38,38,0.15)]",
                    )}
                  >
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full font-mono text-[10px] uppercase font-bold tracking-wider mb-2 bg-[#dedee0]/10 text-[var(--link)]">
                      <span>Foundations</span>
                    </div>
                    <h2 className="text-xl md:text-2xl font-semibold mb-1">
                      {trunk.name}
                    </h2>
                    <p className="text-xs md:text-sm opacity-80 max-w-lg mb-4">
                      {trunk.description}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full">
                      {trunk.nodes.map((node) => (
                        <div
                          key={node.id}
                          className={cn(
                            "p-3 rounded-xl border text-left",
                            isNight
                              ? "bg-white/5 border-white/10"
                              : "bg-[#f5f5f7] border-[#d7d7d9]",
                          )}
                        >
                          <div className="font-bold text-xs mb-1">
                            {node.title}
                          </div>
                          <div className="text-[11px] opacity-75">
                            {node.details}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        ) : (
          /* Conventional Accessible List / Matrix View */
          <div className="w-full max-w-5xl mx-auto flex flex-col gap-6">
            {filteredBranches.map((branch) => (
              <section
                key={branch.id}
                className={cn(
                  "rounded-2xl border p-6 shadow-sm",
                  isNight
                    ? "bg-[#2d2d2f]/80 border-white/10"
                    : "bg-white border-[#d7d7d9]",
                )}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-current/10">
                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className="w-3.5 h-3.5 rounded-full"
                      style={{ backgroundColor: branch.color }}
                    />
                    <h2 className="text-xl font-bold">{branch.name}</h2>
                    <span className="font-mono text-xs opacity-60 uppercase">
                      ({branch.category})
                    </span>
                  </div>
                  <span className="text-xs opacity-75">
                    {branch.nodes.length} Nodes
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {branch.nodes.map((node) => {
                    const isProj = node.type === "project";
                    return (
                      <div
                        key={node.id}
                        className={cn(
                          "p-4 rounded-xl border flex flex-col justify-between transition-all",
                          isProj
                            ? isNight
                              ? "bg-[#dedee0]/10 border-[#dedee0]/40 hover:bg-[#dedee0]/20"
                              : "bg-[#eeeef0] border-[#9f9fa1] hover:bg-[#e8e8ea]"
                            : isNight
                              ? "bg-white/5 border-white/10 hover:border-white/20"
                              : "bg-[#f5f5f7] border-[#d7d7d9] hover:border-[#c6c6c8]",
                        )}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <span className="font-bold text-sm">
                              {node.title}
                            </span>
                            <span
                              className={cn(
                                "font-mono text-[9px] uppercase px-1.5 py-0.5 rounded font-bold",
                                isProj
                                  ? "bg-[var(--text-primary)] text-[var(--bg-color)]"
                                  : "bg-current/10",
                              )}
                            >
                              {node.type}
                            </span>
                          </div>
                          <p className="text-xs opacity-75 mb-3">
                            {node.details}
                          </p>
                          {node.projectId && (
                            <button
                              className="guide-link"
                              onClick={() => openProjectDetail(node.projectId!)}
                            >
                              View {node.title} ↗
                            </button>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-1 mt-2">
                          {node.tags.map((t, idx) => (
                            <span
                              key={idx}
                              className="font-mono text-[10px] px-2 py-0.5 rounded bg-current/5 opacity-70"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Footer Action Bar */}
      <footer className="relative z-20 w-full pt-6 border-t border-current/10 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs opacity-75">
        <div>Vishesh Singh · Software Architecture & Engineering Explorer</div>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => openProjectDetail("aquaalert")}
            className="hover:text-[var(--link)] transition-colors cursor-pointer"
          >
            AquaAlert
          </button>
          <span>•</span>
          <button
            type="button"
            onClick={() => openProjectDetail("studyassistant")}
            className="hover:text-[var(--link)] transition-colors cursor-pointer"
          >
            Study Assistant
          </button>
          <span>•</span>
          <button
            type="button"
            onClick={() => openProjectDetail("boxcricket")}
            className="hover:text-[var(--link)] transition-colors cursor-pointer"
          >
            Box Cricket
          </button>
          <span>•</span>
          <button
            type="button"
            onClick={() => openProjectDetail("habitflow")}
            className="hover:text-[var(--link)] transition-colors cursor-pointer"
          >
            HabitFlow
          </button>
        </div>
      </footer>
    </div>
  );
}

"use client";

import { useWorld } from "@/lib/WorldContext";
import { useState } from "react";
import { cn } from "@/lib/utils";

const nodes = [
  {
    id: "ai",
    label: "Generative AI",
    angle: 0,
    distance: 150,
    desc: "Retrieval-augmented grounding & hallucination control",
  },
  {
    id: "ml",
    label: "Predictive ML",
    angle: 45,
    distance: 180,
    desc: "Random Forest & gradient boosted decision support",
  },
  {
    id: "llm",
    label: "LLMs & Prompting",
    angle: 90,
    distance: 160,
    desc: "Context injection, prompt guardrails, and structured outputs",
  },
  {
    id: "rag",
    label: "RAG Systems",
    angle: 135,
    distance: 190,
    desc: "Dense semantic chunking and FAISS vector indexing",
  },
  {
    id: "dt",
    label: "AI Digital Twins",
    angle: 180,
    distance: 200,
    desc: "Virtual simulation models for telemetry monitoring",
  },
  {
    id: "nlp",
    label: "NLP Pipelines",
    angle: 225,
    distance: 160,
    desc: "Sentence Transformers and semantic similarity",
  },
  {
    id: "hc",
    label: "Community HealthTech",
    angle: 270,
    distance: 220,
    desc: "AquaAlert early warning for rural water security",
  },
  {
    id: "ds",
    label: "Data Science & EDA",
    angle: 315,
    distance: 170,
    desc: "Statistical exploration and telemetry anomaly detection",
  },
];

export default function ResearchRoom() {
  const { exitSection, openProjectDetail, state } = useWorld();
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const isNight = state.theme === "night";

  const activeNode = nodes.find((n) => n.id === selectedNode);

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
              Research notes
            </span>
          </div>
          <h1 className="text-3xl md:text-5xl font-semibold tracking-tight">
            Research interests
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

      {/* Network visualization */}
      <div className="relative z-20 flex-1 my-8 max-w-4xl mx-auto w-full flex flex-col items-center justify-center">
        <p className="text-sm md:text-base opacity-75 max-w-xl text-center mb-8">
          Explore my research interests. Select a topic to see how it connects
          to my work.
        </p>

        <div className="research-map relative w-full max-w-md aspect-square flex items-center justify-center my-4">
          {/* Center Hub Node */}
          <div
            className={cn(
              "relative z-20 w-40 h-40 rounded-full border flex flex-col items-center justify-center text-center p-4 transition-all duration-500 shadow-sm",
              isNight
                ? "bg-[#2a2a2c] border-[#dedee0] shadow-sm"
                : "bg-white border-[#676769] shadow-[0_15px_35px_rgba(38,38,38,0.2)]",
            )}
          >
            <span className="font-mono text-[9px] uppercase tracking-wider text-[var(--link)] font-bold">
              CORE DOMAIN
            </span>
            <span className="font-semibold text-sm tracking-wide">
              Applied AI
            </span>
          </div>

          {/* Orbit Nodes */}
          {nodes.map((node) => {
            const rad = (node.angle * Math.PI) / 180;
            const x = Math.cos(rad) * node.distance;
            const y = Math.sin(rad) * node.distance;
            const isHovered = selectedNode === node.id;

            return (
              <div
                key={node.id}
                className="absolute inset-0 flex items-center justify-center pointer-events-none"
              >
                <svg className="absolute inset-0 w-full h-full overflow-visible z-0 pointer-events-none">
                  <line
                    x1="50%"
                    y1="50%"
                    x2={`calc(50% + ${x}px)`}
                    y2={`calc(50% + ${y}px)`}
                    stroke={
                      isHovered
                        ? "#dedee0"
                        : isNight
                          ? "rgba(255,255,255,0.12)"
                          : "rgba(0,0,0,0.12)"
                    }
                    strokeWidth={isHovered ? 2 : 1}
                    strokeDasharray={isHovered ? "none" : "3 3"}
                    className="transition-colors duration-300"
                  />
                </svg>

                <button
                  type="button"
                  className={cn(
                    "absolute pointer-events-auto px-3 py-1.5 rounded-full border text-xs font-mono font-bold transition-all duration-300 cursor-pointer z-10 whitespace-nowrap shadow-md",
                    isHovered
                      ? "border-[#dedee0] bg-[var(--text-primary)] text-[var(--bg-color)] scale-110 shadow-sm"
                      : isNight
                        ? "border-white/15 bg-[#2d2d2f]/90 text-white/80"
                        : "border-[#c6c6c8] bg-white text-[#353537]",
                  )}
                  style={{ transform: `translate(${x}px, ${y}px)` }}
                  aria-pressed={selectedNode === node.id}
                  onFocus={() => setSelectedNode(node.id)}
                  onClick={() => setSelectedNode(node.id)}
                >
                  {node.label}
                </button>
              </div>
            );
          })}
        </div>

        {/* Dynamic Detail Card */}
        <div
          className={cn(
            "w-full max-w-lg mt-8 p-4 rounded-2xl border text-center font-mono text-xs transition-all",
            activeNode
              ? isNight
                ? "bg-white/10 border-[#dedee0]/40 text-white shadow-sm"
                : "bg-white border-[#929294] text-[#272729] shadow-md"
              : "opacity-60 border-transparent",
          )}
        >
          {activeNode ? (
            <div>
              <span className="font-bold text-[var(--link)] block mb-1 uppercase tracking-wider">
                {activeNode.label}
              </span>
              <p aria-live="polite">{activeNode.desc}</p>
              {["ml", "hc", "rag", "ai"].includes(activeNode.id) && (
                <button
                  className="guide-link mt-3"
                  onClick={() =>
                    openProjectDetail(
                      ["ml", "hc"].includes(activeNode.id)
                        ? "aquaalert"
                        : "studyassistant",
                    )
                  }
                >
                  View related project ↗
                </button>
              )}
            </div>
          ) : (
            <span>Choose a research topic.</span>
          )}
        </div>
      </div>

      {/* Footer */}
      <footer className="relative z-20 w-full pt-6 border-t border-current/10 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs opacity-75">
        <div>Vishesh Singh · Intelligent Systems & Research Lab</div>
        <button
          type="button"
          onClick={exitSection}
          className="hover:text-[var(--link)] transition-colors cursor-pointer"
        >
          Close section
        </button>
      </footer>
    </div>
  );
}

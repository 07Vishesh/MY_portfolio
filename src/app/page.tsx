"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useWorld } from "@/lib/WorldContext";
import { overlayOpen } from "@/lib/utils";

import { projectsData } from "@/lib/data";
import HeroIntroduction from "@/components/hero/HeroIntroduction";
import AIAssistant from "@/components/ai/AIAssistant";
import Navigation from "@/components/navigation/Navigation";
import Exhibition from "@/components/Exhibition";
import { useStill } from "@/components/motion/useStill";
import FrameSequence from "@/components/hero/FrameSequence";
const rooms = {
  about: dynamic(() => import("@/components/sections/AboutRoom")),
  projects: dynamic(() => import("@/components/sections/ProjectsRoom")),
  skills: dynamic(() => import("@/components/sections/SkillsRoom")),
  experience: dynamic(() => import("@/components/sections/ExperienceRoom")),
  research: dynamic(() => import("@/components/sections/ResearchRoom")),
  contact: dynamic(() => import("@/components/sections/ContactRoom")),
  tree: dynamic(() => import("@/components/projects/ProjectTree")),
};

export default function Home() {
  const { portfolio, state, exitSection } = useWorld();
  const { activeSection } = state;
  const [particles, setParticles] = useState(true);
  const reduced = useStill();
  const [playAnyway, setPlayAnyway] = useState(false);
  const animateBackground = !reduced || playAnyway;
  const guide = useRef<HTMLDialogElement>(null);
  function onAsk() {
    guide.current?.showModal();
  }
  const panel = useRef<HTMLDivElement>(null);
  const Room = rooms[activeSection as keyof typeof rooms];
  useEffect(() => {
    if (!portfolio.analytics || !activeSection || navigator.doNotTrack === "1")
      return;
    const timer = setTimeout(() => {
      void fetch("/api/portfolio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "view", section: activeSection }),
      }).catch(() => {});
    }, 450);
    return () => clearTimeout(timer);
  }, [activeSection, portfolio.analytics]);
  useEffect(() => {
    if (!activeSection) return;
    const previous = document.activeElement;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      if (previous instanceof HTMLElement)
        previous.focus({ preventScroll: true });
    };
  }, [activeSection]);

  useEffect(() => {
    if (!activeSection) return;
    panel.current?.focus({ preventScroll: true });
    function close(event: KeyboardEvent) {
      if (event.key === "Escape" && !event.defaultPrevented && !overlayOpen()) {
        exitSection();
      }
    }
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [activeSection, exitSection]);

  return (
    <main className="portfolio" data-motion={animateBackground ? "on" : "off"}>
      <FrameSequence
        active={animateBackground}
        particles={reduced || particles}
      />
      <Navigation
        onAsk={onAsk}
        motionControl={reduced}
        particles={reduced ? playAnyway : particles}
        toggleParticles={() => {
          if (reduced) setPlayAnyway((playing) => !playing);
          else setParticles((enabled) => !enabled);
        }}
      />
      <AIAssistant dialog={guide} />
      <div inert={!!activeSection}>
        <div data-name="hero">
          <HeroIntroduction />
        </div>
        <Exhibition onAsk={onAsk} />
        <noscript>
          <style>
            {
              ".site-nav button,.portfolio button{display:none!important}.chapter{opacity:1!important}"
            }
          </style>
          <section className="chapter">
            {projectsData.map((p) => (
              <article key={p.id}>
                <h2>{p.shortTitle}</h2>
                <p>{portfolio.copy[p.id]}</p>
                <p>{p.approach}</p>
                {p.prototypeDisclaimer && (
                  <small>{p.prototypeDisclaimer}</small>
                )}
                {p.githubUrl && <a href={p.githubUrl}>View code</a>}
              </article>
            ))}
          </section>
        </noscript>
      </div>
      {activeSection && Room && (
        <div
          key={activeSection}
          ref={panel}
          tabIndex={-1}
          className="room fixed inset-0 overflow-y-auto"
        >
          <Room />
        </div>
      )}
    </main>
  );
}

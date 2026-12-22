"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Command,
  X,
  Search,
  Sun,
  Moon,
  Sparkles,
  Play,
  Pause,
} from "lucide-react";
import { personalInfo, projectsData } from "@/lib/data";
import { useWorld } from "@/lib/WorldContext";
import SectionLinks from "./SectionLinks";
import { AskButton } from "../ai/AIAssistant";

const links = [
  ["Home", "home"],
  ["Selected work", "projects"],
  ["About me", "about"],
  ["Experience", "experience"],
  ["Skills", "skills"],
  ["Contact", "contact"],
];
const extra = [
  ["Skill tree", "tree"],
  ["Research", "research"],
];
function searchText(text: string) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}
export default function Navigation({
  onAsk,
  motionControl,
  particles,
  toggleParticles,
}: {
  onAsk: () => void;
  motionControl: boolean;
  particles: boolean;
  toggleParticles: () => void;
}) {
  const { state, enterSection, openProjectDetail, toggleTheme, goHome } =
    useWorld();
  const dialog = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [compact, setCompact] = useState(false);
  const [index, setIndex] = useState(0);
  const items = [
    ...links,
    ...extra,
    ...projectsData.map((p) => [p.shortTitle, p.id]),
    ["Resume", "resume"],
  ].filter(([title]) => searchText(title).includes(searchText(query)));
  function open(compact: boolean) {
    setCompact(compact);
    setQuery("");
    setIndex(0);
    if (!dialog.current?.open) dialog.current?.showModal();
    if (compact) requestAnimationFrame(() => search.current?.focus());
  }
  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      if (
        e.key.toLowerCase() !== "k" ||
        (!e.ctrlKey && !e.metaKey) ||
        e.isComposing
      )
        return;
      e.preventDefault();
      if (dialog.current?.open) dialog.current.close();
      else if (!document.querySelector("dialog[open]")) open(true);
    };
    const nav = document.querySelector("nav.site-nav")!;
    function shade() {
      nav.toggleAttribute("data-scrolled", scrollY > 30);
    }
    shade();
    window.addEventListener("scroll", shade, { passive: true });
    window.addEventListener("keydown", keys);
    return () => {
      window.removeEventListener("keydown", keys);
      window.removeEventListener("scroll", shade);
    };
  }, []);
  function visit(id: string) {
    dialog.current?.close();
    if (id === "home") goHome();
    else if (id === "resume") {
      const link = document.createElement("a");
      link.href = personalInfo.resumePath;
      link.download = "";
      link.click();
    } else if (projectsData.some((p) => p.id === id)) openProjectDetail(id);
    else enterSection(id);
  }
  return (
    <nav
      className="site-nav"
      aria-label="Main navigation"
      data-room={!!state.activeSection}
    >
      <div className="site-brand">
        <button className="signature" onClick={goHome} aria-label="Home">
          V<em>S</em>
        </button>
        {!state.activeSection && (
          <button
            className="particle-control"
            data-motion-control={motionControl}
            aria-label={motionControl ? "Background motion" : "Particles"}
            title={
              motionControl
                ? particles
                  ? "Pause background motion"
                  : "Play background motion"
                : particles
                  ? "Turn particles off"
                  : "Turn particles on"
            }
            aria-pressed={particles}
            onClick={toggleParticles}
          >
            {motionControl ? (
              <>
                {particles ? <Pause size={15} /> : <Play size={15} />}
                {particles ? "Pause" : "Play"} motion
              </>
            ) : (
              <>
                <Sparkles size={16} aria-hidden="true" />
                <span>Particles</span>
              </>
            )}
          </button>
        )}
      </div>
      {!state.activeSection && <SectionLinks />}
      <div className="nav-tools">
        <AskButton onAsk={onAsk} />
        <button
          aria-label="Search portfolio"
          className="shortcut"
          onClick={() => open(true)}
        >
          <Command size={13} /> K
        </button>
        <button
          className="menu-btn"
          onClick={() => open(false)}
          aria-label="Open menu"
        >
          Menu <span />
        </button>
      </div>
      <dialog
        ref={dialog}
        className={compact ? "command" : "menu"}
        aria-label={compact ? "Search portfolio" : "Menu"}
        onClick={(e) => {
          if (e.target === dialog.current && compact) dialog.current?.close();
        }}
      >
        {compact ? (
          <div className="search-body">
            <label>
              <Search size={20} />
              <input
                ref={search}
                placeholder="Search projects and sections"
                aria-label="Search projects and sections"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setIndex(0);
                }}
                onKeyDown={(e) => {
                  if (!items.length) return;
                  if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    visit(items[index][1]);
                  }
                  if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                    e.preventDefault();
                    const next =
                      (index + (e.key === "ArrowUp" ? -1 : 1) + items.length) %
                      items.length;
                    setIndex(next);
                    dialog.current
                      ?.querySelectorAll(".results button")
                      [next]?.scrollIntoView({ block: "nearest" });
                  }
                }}
              />
              <button
                onClick={() => dialog.current?.close()}
                aria-label="Close search"
              >
                <X />
              </button>
            </label>
            <div className="results">
              {items.map(([title, id], i) => (
                <button
                  key={id}
                  onClick={() => visit(id)}
                  data-selected={i === index}
                >
                  {title}
                  <ArrowUpRight size={16} />
                </button>
              ))}
              {!items.length && <p>No matches. Try “skills” or “work”.</p>}
            </div>
          </div>
        ) : (
          <div className="menu-body">
            <header>
              <span className="signature">
                V<em>S</em>
              </span>
              <button
                className="menu-btn"
                onClick={() => dialog.current?.close()}
              >
                Close <X size={19} />
              </button>
            </header>
            <div className="menu-grid">
              <div>
                {links.map(([title, id], i) => (
                  <button
                    key={id}
                    onClick={() => visit(id)}
                    style={{ animationDelay: i * 42 + "ms" }}
                  >
                    <small aria-hidden="true">0{i + 1}</small>
                    {title}
                    <ArrowUpRight />
                  </button>
                ))}
              </div>
              <div className="menu-more">
                <p className="caption">Explore</p>
                {extra.map(([title, id]) => (
                  <button key={id} onClick={() => visit(id)}>
                    {title}
                    <ArrowUpRight size={16} />
                  </button>
                ))}
                <a href={personalInfo.resumePath} download>
                  Resume <ArrowUpRight size={16} />
                </a>
                <button onClick={() => open(true)}>
                  Search <Search size={16} />
                </button>
                <button onClick={toggleTheme}>
                  {state.theme === "night" ? (
                    <>
                      Light mode <Sun size={16} />
                    </>
                  ) : (
                    <>
                      Dark mode <Moon size={16} />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </nav>
  );
}

"use client";
import { ArrowDown, ArrowUpRight, Download } from "lucide-react";
import { motion } from "motion/react";
import { useStill } from "../motion/useStill";
import { useWorld } from "@/lib/WorldContext";
import { personalInfo } from "@/lib/data";

function NamePart({
  word,
  period = false,
}: {
  word: string;
  period?: boolean;
}) {
  const still = useStill();
  return (
    <motion.span
      aria-hidden="true"
      whileHover={still ? undefined : "wave"}
      initial={false}
      animate="rest"
    >
      {Array.from(word, (letter, i) => (
        <motion.i
          key={i}
          variants={{
            wave: {
              y: [0, -9, 0],
              transition: {
                delay: i * 0.04,
                duration: 0.42,
                ease: "easeInOut",
              },
            },
            rest: { y: 0, transition: { duration: 0.14 } },
          }}
        >
          {letter}
        </motion.i>
      ))}
      {period && <b>.</b>}
    </motion.span>
  );
}

export default function HeroIntroduction() {
  const { portfolio, enterSection } = useWorld();
  const [first, last] = personalInfo.name.split(" ");
  return (
    <section className="opening" aria-label="Introduction" id="home">
      <div className="hero-stage">
        <div className="intro-copy">
          <p className="caption status">
            <i />
            {portfolio.copy.availability}
          </p>
          <h1 aria-label={personalInfo.name}>
            <NamePart word={first} /> <NamePart word={last} period />
          </h1>
          <p className="intro-role">{portfolio.copy.role}</p>
          <div className="actions">
            <a className="pearl" href="#work">
              View work <ArrowDown size={17} />
            </a>
            <button
              className="text-action"
              onClick={() => enterSection("contact")}
            >
              Get in touch <ArrowUpRight size={16} />
            </button>
          </div>
        </div>
        <div className="intro-foot">
          <div className="networks">
            <a href={personalInfo.github} target="_blank" rel="noreferrer">
              GitHub <ArrowUpRight size={14} />
            </a>
            <a href={personalInfo.linkedin} target="_blank" rel="noreferrer">
              LinkedIn <ArrowUpRight size={14} />
            </a>
            <a href={personalInfo.resumePath} download>
              Resume <Download size={14} />
            </a>
          </div>
          <a href="#intro" className="scroll-note">
            <ArrowDown size={15} /> Scroll to explore
          </a>
          <div className="frame-readout caption" aria-hidden="true">
            <span data-frame-label>001</span>
            <i />
            241
          </div>
        </div>
      </div>
    </section>
  );
}

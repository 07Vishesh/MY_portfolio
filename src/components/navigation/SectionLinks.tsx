"use client";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { useStill } from "../motion/useStill";

const sections = [
  ["intro", "About"],
  ["work", "Work"],
  ["profile", "Experience"],
  ["toolkit", "Skills"],
  ["connect", "Contact"],
];
export default function SectionLinks() {
  const [current, setCurrent] = useState("");
  const [preview, setPreview] = useState("");
  const still = useStill();
  useEffect(() => {
    const targets = sections
      .map(([id]) => document.getElementById(id))
      .filter((el) => el !== null);
    let observer: IntersectionObserver;
    function watch() {
      observer?.disconnect();
      const line = Math.floor(innerHeight * 0.43);
      observer = new IntersectionObserver(
        () => {
          const active = targets.find((el) => {
            const box = el.getBoundingClientRect();
            return box.top <= line + 1 && box.bottom > line + 1;
          });
          setCurrent(active?.id ?? "");
        },
        { rootMargin: `-${line}px 0px -${innerHeight - line - 1}px 0px` },
      );
      targets.forEach((el) => observer.observe(el));
    }
    watch();
    window.addEventListener("resize", watch);
    return () => {
      window.removeEventListener("resize", watch);
      observer.disconnect();
    };
  }, []);
  return (
    <div
      className="jump-links"
      onPointerLeave={() => setPreview("")}
      onBlur={() => setPreview("")}
    >
      {sections.map(([id, label]) => (
        <a
          key={id}
          href={`#${id}`}
          aria-current={current === id ? "location" : undefined}
          onFocus={() => setPreview(id)}
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") setPreview(id);
          }}
        >
          {(preview || current) === id && (
            <motion.span
              className="section-focus"
              aria-hidden="true"
              layoutId={still ? undefined : "section-focus"}
              transition={{ type: "spring", stiffness: 460, damping: 34 }}
            />
          )}
          {label}
        </a>
      ))}
    </div>
  );
}

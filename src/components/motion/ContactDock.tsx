"use client";
import { useState } from "react";
import { motion } from "motion/react";
import {
  CodeXml,
  BriefcaseBusiness,
  Braces,
  BookOpen,
  MessageCircle,
  ArrowUp,
} from "lucide-react";
import { personalInfo } from "@/lib/data";
import { useWorld } from "@/lib/WorldContext";
import { useStill } from "./useStill";

export default function ContactDock({ onAsk }: { onAsk: () => void }) {
  const { enterSection } = useWorld();
  const still = useStill();
  const [active, setActive] = useState(-1);
  const items = [
    { label: "GitHub", icon: CodeXml, href: personalInfo.github },
    { label: "LinkedIn", icon: BriefcaseBusiness, href: personalInfo.linkedin },
    { label: "LeetCode", icon: Braces, href: personalInfo.leetcode },
    {
      label: "Research",
      icon: BookOpen,
      action: () => enterSection("research"),
    },
    { label: "Ask", icon: MessageCircle, action: onAsk },
    { label: "Back to top", icon: ArrowUp, href: "#home" },
  ];
  return (
    <div
      className="contact-dock"
      role="group"
      aria-label="Links and shortcuts"
      onPointerLeave={() => setActive(-1)}
      onBlur={() => setActive(-1)}
    >
      {items.map(({ label, icon: Icon, href, action }, i) => {
        const distance = active < 0 ? Infinity : Math.abs(i - active);
        const content = (
          <>
            <motion.span
              className="dock-icon"
              aria-hidden="true"
              animate={
                still
                  ? {}
                  : {
                      y: distance === 0 ? -10 : distance === 1 ? -3 : 0,
                      scale: distance === 0 ? 1.23 : distance === 1 ? 1.06 : 1,
                    }
              }
              transition={{ type: "spring", stiffness: 420, damping: 24 }}
            >
              <Icon size={20} strokeWidth={1.8} />
            </motion.span>
            <span>{label}</span>
          </>
        );
        const events = {
          onPointerEnter: (event: React.PointerEvent) => {
            if (event.pointerType === "mouse") setActive(i);
          },
          onFocus: () => setActive(i),
        };
        return href ? (
          <a key={label} href={href} {...events}>
            {content}
          </a>
        ) : (
          <button key={label} onClick={action} {...events}>
            {content}
          </button>
        );
      })}
    </div>
  );
}

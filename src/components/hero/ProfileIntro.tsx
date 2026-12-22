"use client";
import { ArrowUpRight, Download } from "lucide-react";
import { personalInfo, projectsData } from "@/lib/data";
import { useWorld } from "@/lib/WorldContext";
import { Motif } from "../projects/ProjectIndex";

export default function ProfileIntro() {
  const { openProjectDetail, enterSection } = useWorld();
  return (
    <section
      id="intro"
      className="bio"
      aria-labelledby="bio-name"
      data-name="about"
    >
      <div className="bio-copy">
        <p className="caption">[ About me ]</p>
        <h2 id="bio-name">{personalInfo.name}</h2>
        <p>{personalInfo.tagline}</p>
        <div className="bio-study">
          <p className="caption">[ Education ]</p>
          <p>{personalInfo.education}</p>
          <p>{personalInfo.studyPeriod}</p>
        </div>
        <div className="bio-links">
          <button onClick={() => enterSection("contact")}>
            Get in touch <ArrowUpRight size={15} />
          </button>
          <a href={personalInfo.resumePath} download>
            Resume <Download size={15} />
          </a>
        </div>
      </div>
      <div className="bio-window" aria-hidden="true" />
      <div className="bio-index">
        <p className="caption">[ Project index ]</p>
        {projectsData.map((project) => (
          <button
            key={project.id}
            data-project={project.id}
            onClick={() => openProjectDetail(project.id)}
          >
            <Motif id={project.id} />
            <span>{project.shortTitle}</span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </button>
        ))}
        <a className="bio-mail" href={`mailto:${personalInfo.email}`}>
          {personalInfo.email}
        </a>
      </div>
    </section>
  );
}

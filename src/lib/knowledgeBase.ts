import {
  experienceData,
  personalInfo,
  projectsData,
  technicalSkills,
} from "./data";

export type GuideAction =
  | { label: string; actionType: "about" | "skills" | "tree" | "resume" }
  | { label: string; actionType: "contact"; payload?: string }
  | { label: string; actionType: "project"; payload: string };

export interface AssistantResponse {
  content: string;
  actions?: GuideAction[];
  demoUrl?: string;
}

export type QuestionCategory =
  | "A_PORTFOLIO"
  | "B_FOLLOWUP"
  | "C_TECHNICAL"
  | "D_UNRELATED";

export function classifyQuestion(
  query: string,
  lastTopic: string | null,
): { category: QuestionCategory; matchedProject?: string; topic?: string } {
  const q = query.toLowerCase().trim();

  // Follow-up questions (Category B): Pronouns or short reference questions
  const isFollowUpPattern =
    q.startsWith("explain that") ||
    q.startsWith("explain it") ||
    q.startsWith("tell me more about that") ||
    q.includes("in more detail") ||
    q.includes("more detail") ||
    q.startsWith("which database") ||
    q.startsWith("what database") ||
    q.startsWith("how does that work") ||
    q.startsWith("what are its limitations") ||
    q.startsWith("what are the limitations") ||
    q.startsWith("how does it work") ||
    q === "more info" ||
    q === "tell me more";

  // Category A & C: Check for specific project mentions
  if (
    q.includes("aquaalert") ||
    q.includes("water") ||
    q.includes("health monitoring") ||
    q.includes("outbreak")
  ) {
    return { category: "A_PORTFOLIO", matchedProject: "aquaalert" };
  }
  if (
    q.includes("study assistant") ||
    q.includes("study app") ||
    /\brag\b/.test(q) ||
    q.includes("faiss")
  ) {
    return { category: "A_PORTFOLIO", matchedProject: "studyassistant" };
  }
  if (
    q.includes("box cricket") ||
    q.includes("cricket") ||
    q.includes("booking") ||
    q.includes("turf") ||
    q.includes("conflict")
  ) {
    return { category: "A_PORTFOLIO", matchedProject: "boxcricket" };
  }
  if (
    q.includes("habitflow") ||
    q.includes("habit") ||
    q.includes("similar-user") ||
    q.includes("streak") ||
    q.includes("75-day")
  ) {
    return { category: "A_PORTFOLIO", matchedProject: "habitflow" };
  }

  if (isFollowUpPattern && lastTopic) {
    return { category: "B_FOLLOWUP", matchedProject: lastTopic };
  }

  // Contact (Check before generic profile name match)
  if (
    q.includes("contact") ||
    q.includes("email") ||
    q.includes("reach") ||
    q.includes("hire") ||
    q.includes("message") ||
    q.includes("phone")
  ) {
    return { category: "A_PORTFOLIO", topic: "contact" };
  }

  // Resume
  if (
    q.includes("resume") ||
    q.includes("résumé") ||
    q.includes("cv") ||
    q.includes("download resume") ||
    q.includes("pdf")
  ) {
    return { category: "A_PORTFOLIO", topic: "resume" };
  }

  if (
    /\b(celebal|codeveda|jainson|internships?|experience|college|university|cgpa)\b/.test(
      q,
    )
  ) {
    return { category: "A_PORTFOLIO", topic: "profile" };
  }

  // Skills & Tech Stack
  if (
    q.includes("skill") ||
    q.includes("technologies") ||
    q.includes("tech stack") ||
    q.includes("programming language") ||
    q.includes("framework") ||
    q.includes("tools")
  ) {
    return { category: "A_PORTFOLIO", topic: "skills" };
  }

  // Website architecture (Category C)
  if (
    q.includes("sculpture") ||
    q.includes("animation") ||
    q.includes("scroll") ||
    q.includes("road") ||
    q.includes("character") ||
    q.includes("navigation") ||
    q.includes("how does the website") ||
    q.includes("how is this website") ||
    q.includes("structure") ||
    q.includes("portfolio built")
  ) {
    return { category: "C_TECHNICAL", topic: "website" };
  }

  if (q.includes("project") || q.includes("portfolio")) {
    return { category: "A_PORTFOLIO", topic: "projects_overview" };
  }

  // Profile & general background
  if (
    q.includes("who is") ||
    q.includes("about vishesh") ||
    q.includes("background") ||
    q.includes("bio") ||
    q.includes("education") ||
    q.includes("degree") ||
    q.includes("piet") ||
    q.includes("vishesh")
  ) {
    return { category: "A_PORTFOLIO", topic: "profile" };
  }

  // General project overview query
  if (q.includes("work")) {
    return { category: "A_PORTFOLIO", topic: "projects_overview" };
  }

  // Unrelated refusal default
  return { category: "D_UNRELATED" };
}

export function answerPortfolioQuestion(
  query: string,
  lastTopic: string | null,
): {
  response: AssistantResponse;
  newTopic: string | null;
} {
  const { topic, matchedProject, category } = classifyQuestion(
    query,
    lastTopic,
  );
  const project = projectsData.find((item) => item.id === matchedProject);
  if (project) {
    const detail =
      category === "B_FOLLOWUP"
        ? project.architecture.join("\n\n")
        : project.approach;
    return {
      newTopic: project.id,
      response: {
        demoUrl: project.demoUrl,
        content: [
          project.title,
          detail,
          project.tags.join(" · "),
          project.prototypeDisclaimer,
        ]
          .filter(Boolean)
          .join("\n\n"),
        actions: [
          { label: "View project", actionType: "project", payload: project.id },
          {
            label: "Discuss this",
            actionType: "contact",
            payload: `Project discussion: ${project.title}`,
          },
        ],
      },
    };
  }

  const profile = personalInfo;
  const answers: Record<string, AssistantResponse> = {
    profile: {
      content: [
        `${profile.name} · ${profile.role}`,
        `${profile.education}\n${profile.studyPeriod} · CGPA ${profile.cgpa}`,
        experienceData
          .map((job) => `${job.company} — ${job.role} (${job.period})`)
          .join("\n\n"),
      ].join("\n\n"),
      actions: [
        { label: "About Vishesh", actionType: "about" },
        { label: "Resume", actionType: "resume" },
      ],
    },
    website: {
      content:
        "This site uses Next.js 16, TypeScript and Tailwind CSS. Your scroll position selects one of 241 frames of the glass sphere. Scroll through the introduction to turn the glass into a field of particles. Move the pointer through the ring or scroll back to reverse the transition. Reduced motion keeps the first frame still. The project cards have interactive demos. Press Ctrl or Command and K to search.",
      actions: [{ label: "Open the project tree", actionType: "tree" }],
    },
    contact: {
      content: `Email Vishesh at ${profile.email}. Use Contact to write or copy a message.`,
      actions: [{ label: "Open contact", actionType: "contact" }],
    },
    resume: {
      content:
        "The two-page resume includes education, projects and internship experience.",
      actions: [{ label: "Resume", actionType: "resume" }],
    },
    skills: {
      content: technicalSkills
        .map(
          (group) =>
            `${group.category}: ${group.skills.map((skill) => skill.name).join(", ")}`,
        )
        .join("\n\n"),
      actions: [{ label: "Explore skills", actionType: "skills" }],
    },
    projects_overview: {
      content:
        "Pick a project to see the problem, technical approach and design decisions.",
      actions: projectsData.map((item) => ({
        label: item.title,
        actionType: "project",
        payload: item.id,
      })),
    },
  };
  return {
    newTopic: null,
    response: answers[topic ?? ""] ?? {
      content:
        "I can help with Vishesh’s projects, skills, experience or resume. Try asking about HabitFlow.",
    },
  };
}

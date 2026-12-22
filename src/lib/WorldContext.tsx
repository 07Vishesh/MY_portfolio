"use client";

import type { Portfolio } from "./content";
import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useCallback,
  useEffect,
} from "react";
import { sectionIds, projectsData } from "./data";

export type Theme = "day" | "night";

export type ContactPrefill = {
  subject?: string;
};

export type WorldState = {
  theme: Theme;
  activeSection: string | null;
  activeProjectId: string | null;
  contactPrefill: ContactPrefill | null;
};

type ContactDraft = {
  name: string;
  email: string;
  subject?: string;
  message: string;
};

type WorldContextType = {
  portfolio: Portfolio;
  state: WorldState;
  enterSection: (sectionId: string) => void;
  exitSection: () => void;
  goHome: () => void;
  draft: ContactDraft;
  setDraft: React.Dispatch<React.SetStateAction<ContactDraft>>;
  toggleTheme: () => void;
  openContactWithPrefill: (prefill: ContactPrefill) => void;
  openProjectDetail: (projectId: string) => void;
};

const initialState: WorldState = {
  theme: "night",
  activeSection: null,
  activeProjectId: null,
  contactPrefill: null,
};

const WorldContext = createContext<WorldContextType | undefined>(undefined);

export const WorldProvider = ({
  children,
  portfolio,
}: {
  children: ReactNode;
  portfolio: Portfolio;
}) => {
  const [state, setState] = useState<WorldState>(initialState);

  const [draft, setDraft] = useState<ContactDraft>({
    name: "",
    email: "",
    message: "",
  });

  useEffect(() => {
    const loadPreferences = () => {
      let theme: Theme = "night";
      try {
        const saved = localStorage.getItem("vishesh_portfolio_theme");
        if (saved === "day" || saved === "night") theme = saved;
      } catch {
        /* Preferences remain optional. */
      }
      setState((prev) => ({
        ...prev,
        theme,
      }));
    };
    loadPreferences();
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", state.theme === "night");
  }, [state.theme]);

  const updateState = useCallback((updates: Partial<WorldState>) => {
    setState((prev) => ({ ...prev, ...updates }));
  }, []);

  function toggleTheme() {
    const theme = state.theme === "day" ? "night" : "day";
    try {
      localStorage.setItem("vishesh_portfolio_theme", theme);
    } catch {}
    updateState({ theme });
  }

  // All rooms share the same underlying document scroll position.
  const navigate = useCallback(
    (
      section: string | null,
      projectId: string | null = null,
      prefill: ContactPrefill | null = null,
      fromHistory = false,
    ) => {
      if (!fromHistory) {
        const fragment = projectId
          ? `#projects/${projectId}`
          : section
            ? `#${section}`
            : "";
        if (window.location.hash !== fragment) {
          window.history.pushState(
            null,
            "",
            fragment || window.location.pathname + window.location.search,
          );
        }
      }
      setState((prev) => ({
        ...prev,
        activeSection: section,
        activeProjectId: projectId,
        contactPrefill: prefill,
      }));
    },
    [],
  );

  useEffect(() => {
    const syncLocation = () => {
      const [name, id] = window.location.hash.slice(1).split("/");
      const section = sectionIds.includes(name) ? name : null;
      const project =
        section === "projects" && projectsData.some((item) => item.id === id)
          ? id
          : null;
      navigate(section, project, null, true);
    };
    if (window.location.hash) syncLocation();
    window.addEventListener("hashchange", syncLocation);
    return () => window.removeEventListener("hashchange", syncLocation);
  }, [navigate]);

  const enterSection = useCallback((id: string) => navigate(id), [navigate]);
  const exitSection = useCallback(() => navigate(null), [navigate]);
  const goHome = useCallback(() => {
    navigate(null);
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [navigate]);

  const openContactWithPrefill = useCallback(
    (prefill: ContactPrefill) => navigate("contact", null, prefill),
    [navigate],
  );
  const openProjectDetail = useCallback(
    (id: string) => navigate("projects", id),
    [navigate],
  );

  return (
    <WorldContext.Provider
      value={{
        portfolio,
        state,
        enterSection,
        exitSection,
        goHome,
        draft,
        setDraft,
        toggleTheme,
        openContactWithPrefill,
        openProjectDetail,
      }}
    >
      {children}
    </WorldContext.Provider>
  );
};

export const useWorld = () => {
  const context = useContext(WorldContext);
  if (!context) {
    throw new Error("useWorld must be used within a WorldProvider");
  }
  return context;
};

import { personalInfo, projectsData } from "./data";

export const fields = [
  {
    key: "role",
    label: "Introduction",
    limit: 68,
    initial: personalInfo.role + ".",
  },
  {
    key: "availability",
    label: "Availability",
    limit: 20,
    initial: "Available for work",
  },
  ...projectsData.map((p) => ({
    key: p.id,
    label: p.shortTitle,
    limit: 220,
    initial: p.subtitle,
  })),
];
export type Copy = Record<string, string>;
export type Portfolio = {
  copy: Copy;
  mail: boolean;
  ai: boolean;
  analytics: boolean;
};
export const defaults: Copy = Object.fromEntries(
  fields.map((f) => [f.key, f.initial]),
);
export function parseCopy(value: unknown): Copy | null {
  if (!value || typeof value !== "object") return null;
  const result: Copy = {};
  for (const { key, limit } of fields) {
    const text = (value as Record<string, unknown>)[key];
    if (typeof text !== "string" || !text.trim() || text.length > limit)
      return null;
    result[key] = text.trim();
  }
  return result;
}

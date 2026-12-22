import "server-only";
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { isAbsolute, join } from "node:path";
import { defaults, parseCopy, type Portfolio, type Copy } from "./content";

const dir = process.env.PORTFOLIO_DATA_DIR;
const token = process.env.PORTFOLIO_ADMIN_TOKEN;
// The optional editor and view counts require one persistent filesystem.
export const enabled = !!(
  process.env.VERCEL !== "1" &&
  dir &&
  isAbsolute(dir) &&
  token &&
  token.length >= 32
);
export const sections = [
  "hero",
  "about",
  "projects",
  "skills",
  "experience",
  "research",
  "tree",
  "contact",
  "end",
] as const;
type Counts = Record<string, number>;

function load(file: string): unknown {
  if (!enabled) return null;
  try {
    return JSON.parse(readFileSync(join(dir!, file), "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}
function save(file: string, value: object) {
  if (!enabled) throw Error("Publishing disabled");
  mkdirSync(dir!, { recursive: true, mode: 0o700 });
  const path = join(dir!, file);
  writeFileSync(path + ".tmp", JSON.stringify(value), { mode: 0o600 });
  renameSync(path + ".tmp", path);
}
export function publish(copy: Copy) {
  save("content.json", copy);
}
export function getPortfolio(): Portfolio {
  let copy = defaults;
  try {
    copy = parseCopy(load("content.json")) ?? defaults;
  } catch {
    console.warn("Portfolio content unavailable. Using defaults.");
  }
  return {
    copy,
    analytics: enabled && process.env.PORTFOLIO_ANALYTICS === "1",
    mail: !!(process.env.RESEND_FROM && process.env.RESEND_API_KEY),
    ai: !!(process.env.OPENAI_API_KEY && process.env.OPENAI_MODEL),
  };
}
export function counts(): Counts {
  const value = load("views.json") as Counts | null;
  return Object.fromEntries(
    sections.map((k) => [k, Number.isSafeInteger(value?.[k]) ? value![k] : 0]),
  );
}
// Synchronous read, increment and replace on a single Node server.
export function view(section: string) {
  const data = counts();
  if (!Object.hasOwn(data, section)) return false;
  data[section]++;
  save("views.json", data);
  return true;
}

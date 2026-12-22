import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function overlayOpen() {
  return Boolean(
    document.querySelector("dialog[open], [aria-expanded=true][aria-controls=mobile-menu]"),
  );
}

export function ignoreShortcut(event: KeyboardEvent) {
  return (
    event.defaultPrevented ||
    event.isComposing ||
    event.metaKey ||
    event.altKey ||
    event.ctrlKey ||
    overlayOpen() ||
    (event.target instanceof Element &&
      Boolean(event.target.closest("input,textarea,select,[contenteditable]")))
  );
}

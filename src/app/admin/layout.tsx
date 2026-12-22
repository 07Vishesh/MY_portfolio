import { notFound } from "next/navigation";
import { enabled } from "@/lib/publishing";
import type { ReactNode } from "react";
export const metadata = {
  title: "Portfolio editor",
  robots: { index: false, follow: false },
};
export default function AdminLayout({ children }: { children: ReactNode }) {
  if (!enabled) notFound();
  return children;
}

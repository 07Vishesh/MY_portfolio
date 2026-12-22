import { ArrowUpRight } from "lucide-react";

export default function DemoLink({ url }: { url?: string }) {
  if (!url) return null;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="live-demo"
    >
      Live demo <ArrowUpRight aria-hidden="true" size={16} />
    </a>
  );
}

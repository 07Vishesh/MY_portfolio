import type { Metadata } from "next";
import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/space-grotesk/index.css";
import "./globals.css";
import "./sequence.css";
import "./conversation.css";
import WorldProvider from "@/components/Providers";
import { getPortfolio } from "@/lib/publishing";
export const dynamic = "force-dynamic";

const title = "Vishesh Singh | Software developer · AI and web applications";
const description =
  "Explore Vishesh Singh’s document search, water monitoring, booking and habit tracking projects, internship experience and resume.";
function publicOrigin() {
  const custom = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  for (const candidate of [custom, production && `https://${production}`]) {
    if (!candidate) continue;
    try {
      const url = new URL(candidate);
      if (url.protocol === "https:" && !url.username && !url.password) {
        return url.origin;
      }
    } catch {
      // A malformed optional URL should not take the site offline.
    }
  }
}

const site = publicOrigin();
const images = site ? [new URL("/sequence/large/001.webp", site)] : [];

export const metadata: Metadata = {
  ...(site ? { metadataBase: new URL(site), alternates: { canonical: "/" } } : {}),
  title,
  description,
  icons: { icon: "/monogram.svg" },
  openGraph: { title, description, type: "website", images },
  twitter: { card: "summary_large_image", title, description, images },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased">
        <WorldProvider portfolio={getPortfolio()}>{children}</WorldProvider>
      </body>
    </html>
  );
}

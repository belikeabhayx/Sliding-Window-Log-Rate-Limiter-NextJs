import type { Metadata } from "next";
import { HeaderBar } from "../../components/rate-limiter-lab/HeaderBar";
import { AboutContent } from "../../components/about/AboutContent";

export const metadata: Metadata = {
  title: "About — Abhay Chauhan | Rate Limiter Lab",
  description:
    "About Abhay Chauhan — Manifest V3 Chrome Extension & Next.js Full-Stack Engineer, creator of Borderly, and builder of Rate Limiter Lab.",
};

export default function AboutPage() {
  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-slate-50 text-slate-900">
      <HeaderBar activeTab="about" />
      <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden scroll-smooth">
        <AboutContent />
      </div>
    </div>
  );
}

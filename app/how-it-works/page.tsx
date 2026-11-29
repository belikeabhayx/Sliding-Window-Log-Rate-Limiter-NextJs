import type { Metadata } from "next";
import { HeaderBar } from "../../components/rate-limiter-lab/HeaderBar";
import { HowItWorksGuide } from "../../components/how-it-works/HowItWorksGuide";

export const metadata: Metadata = {
  title: "How It Works — Rate Limiter Lab",
  description:
    "Beginner-friendly, step-by-step guide to understanding and building a Sliding Window Log rate limiter from scratch.",
};

export default function HowItWorksPage() {
  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-slate-50 text-slate-900">
      <HeaderBar activeTab="how-it-works" />
      <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden scroll-smooth">
        <HowItWorksGuide />
      </div>
    </div>
  );
}

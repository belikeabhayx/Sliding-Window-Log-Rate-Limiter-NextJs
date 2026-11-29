import type { Metadata } from "next";
import { HeaderBar } from "../../components/rate-limiter-lab/HeaderBar";
import { HowItWorksGuide } from "../../components/how-it-works/HowItWorksGuide";
import { AUTHOR_NAME, AUTHOR_URL, SITE_NAME, SITE_URL } from "../../lib/seo/site";

export const metadata: Metadata = {
  title: "How Sliding Window Log Works — Step-by-Step Guide",
  description:
    "Beginner-friendly, step-by-step guide to understanding and building a Sliding Window Log rate limiter in TypeScript, Redis Lua, and Next.js.",
  alternates: {
    canonical: "/how-it-works",
  },
  openGraph: {
    title: `How Sliding Window Log Works | ${SITE_NAME}`,
    description:
      "Learn why Sliding Window Log eliminates 2x boundary spikes and build it step by step in TypeScript, Redis Lua, and Next.js.",
    url: "/how-it-works",
    type: "article",
    authors: [AUTHOR_NAME],
  },
  twitter: {
    title: `How Sliding Window Log Works | ${SITE_NAME}`,
    description:
      "Learn why Sliding Window Log eliminates 2x boundary spikes and build it step by step in TypeScript, Redis Lua, and Next.js.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "TechArticle",
  headline: "How the Sliding Window Log Rate Limiter Works",
  description:
    "Beginner-friendly, step-by-step guide to understanding and building a Sliding Window Log rate limiter from scratch.",
  url: `${SITE_URL}/how-it-works`,
  author: {
    "@type": "Person",
    name: AUTHOR_NAME,
    url: AUTHOR_URL,
  },
  publisher: {
    "@type": "Person",
    name: AUTHOR_NAME,
    url: AUTHOR_URL,
  },
};

export default function HowItWorksPage() {
  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-slate-50 text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HeaderBar activeTab="how-it-works" />
      <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden scroll-smooth">
        <HowItWorksGuide />
      </div>
    </div>
  );
}

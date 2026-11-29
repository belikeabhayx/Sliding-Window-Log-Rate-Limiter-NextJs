import type { Metadata } from "next";
import { HeaderBar } from "../../components/rate-limiter-lab/HeaderBar";
import { AboutContent } from "../../components/about/AboutContent";
import { AUTHOR_NAME, AUTHOR_URL, SITE_NAME, SITE_URL } from "../../lib/seo/site";

export const metadata: Metadata = {
  title: "About Abhay Chauhan",
  description:
    "About Abhay Chauhan — Manifest V3 Chrome Extension & Next.js Full-Stack Engineer, creator of Borderly v2.0.0, and builder of Rate Limiter Lab.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: `About ${AUTHOR_NAME} | ${SITE_NAME}`,
    description:
      "Independent full-stack JavaScript/TypeScript engineer building Manifest V3 Chrome extensions (Borderly v2.0.0) and high-performance Next.js applications.",
    url: "/about",
    type: "profile",
  },
  twitter: {
    title: `About ${AUTHOR_NAME} | ${SITE_NAME}`,
    description:
      "Independent full-stack JavaScript/TypeScript engineer building Manifest V3 Chrome extensions (Borderly v2.0.0) and high-performance Next.js applications.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: `${SITE_URL}/about`,
  mainEntity: {
    "@type": "Person",
    name: AUTHOR_NAME,
    url: AUTHOR_URL,
    email: "mailto:abhay.jsx@gmail.com",
    jobTitle: "Manifest V3 Chrome Extension & Next.js Full-Stack Engineer",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Delhi",
      addressCountry: "IN",
    },
    sameAs: [
      "https://abhxy.com",
      "https://github.com/belikeabhayx",
      "https://www.linkedin.com/in/belikeabhayx",
      "https://x.com/belikeabhayx",
    ],
  },
};

export default function AboutPage() {
  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-slate-50 text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HeaderBar activeTab="about" />
      <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden scroll-smooth">
        <AboutContent />
      </div>
    </div>
  );
}

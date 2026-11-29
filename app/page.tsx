import type { Metadata } from "next";
import { RateLimiterLab } from "../components/rate-limiter-lab/RateLimiterLab";
import { AUTHOR_NAME, AUTHOR_URL, SITE_NAME, SITE_URL } from "../lib/seo/site";

export const metadata: Metadata = {
  title: {
    absolute: `${SITE_NAME} — Interactive Sliding Window Log Simulator`,
  },
  description:
    "Watch requests travel through a live Sliding Window Log rate limiter. Test bursts, weighted cost, per-user keys, Memory & Redis Lua engines, and exact Retry-After headers.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: `${SITE_NAME} — Interactive Sliding Window Log Simulator`,
    description:
      "Watch requests travel through a live Sliding Window Log rate limiter across Memory and Redis Lua engines.",
    url: "/",
    type: "website",
  },
  twitter: {
    title: `${SITE_NAME} — Interactive Sliding Window Log Simulator`,
    description:
      "Watch requests travel through a live Sliding Window Log rate limiter across Memory and Redis Lua engines.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: SITE_NAME,
  url: SITE_URL,
  applicationCategory: "DeveloperApplication",
  operatingSystem: "Any",
  description:
    "Interactive visual simulator for the Sliding Window Log rate limiter supporting Memory and Redis Lua backends.",
  author: {
    "@type": "Person",
    name: AUTHOR_NAME,
    url: AUTHOR_URL,
  },
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <RateLimiterLab />
    </>
  );
}

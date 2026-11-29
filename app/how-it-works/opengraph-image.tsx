import { OG_SIZE, renderOgCard } from "../../lib/seo/og-card";

export const alt =
  "How the Sliding Window Log Rate Limiter Works — Step-by-Step Guide";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return renderOgCard({
    eyebrow: "Beginner-to-Builder Guide",
    title: "How Sliding Window Log Works",
    subtitle:
      "Learn why Sliding Window Log eliminates 2x boundary spikes and build it step by step in TypeScript, Redis Lua, and Next.js.",
    pills: ["Interactive Trace", "6-Step Tutorial", "Atomic Redis Lua"],
    visualKind: "guide",
  });
}

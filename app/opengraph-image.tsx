import { OG_SIZE, renderOgCard } from "../lib/seo/og-card";

export const alt =
  "Rate Limiter Lab — Interactive Sliding Window Log Simulator";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return renderOgCard({
    eyebrow: "Live Interactive Simulator",
    title: "Sliding Window Log Rate Limiter",
    subtitle:
      "Watch exact timestamps glide, prune, and enforce strict rate limits in real time across Memory and Redis Lua.",
    pills: ["Zero Boundary Spikes", "Memory + Redis Lua", "Exact Retry-After"],
    visualKind: "simulator",
  });
}

import { OG_SIZE, renderOgCard } from "../../lib/seo/og-card";

export const alt =
  "About Abhay Chauhan — Full-Stack & Chrome Extension Engineer";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return renderOgCard({
    eyebrow: "Creator & Architecture",
    title: "Abhay Chauhan — Full-Stack Engineer",
    subtitle:
      "Independent TypeScript engineer building Manifest V3 Chrome extensions (Borderly v2.0.0) and high-performance Next.js apps.",
    pills: ["Manifest V3", "Next.js 16", "TypeScript"],
    visualKind: "about",
  });
}

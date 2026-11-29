import React from "react";
import Link from "next/link";

const SPECIALTIES = [
  {
    title: "Manifest V3 Chrome Extensions",
    desc: "TypeScript MV3 extensions, local-first DOM overlays, narrow on-demand permission audits, and Chrome Web Store launches.",
    badge: "MV3 · Service Workers",
  },
  {
    title: "Next.js & Headless WooCommerce",
    desc: "Next.js 15/16 App Router storefronts, multilingual routes, ISR/edge caching, and sub-120ms TTFB optimization.",
    badge: "Next.js 16 · ISR",
  },
  {
    title: "Full-Stack TypeScript & CMS",
    desc: "React 19, SvelteKit 5, Node.js, Payload CMS 3, PostgreSQL, Drizzle ORM, Prisma, tRPC, Auth.js, and REST APIs.",
    badge: "TypeScript · PostgreSQL",
  },
  {
    title: "Performance & Technical SEO",
    desc: "Cached-route TTFB remediation, bundle trimming, canonical guardrails, and structured data.",
    badge: "Core Web Vitals",
  },
];

const FLAGSHIP_WORK = [
  {
    name: "Borderly v2.0.0",
    tag: "Manifest V3 Chrome Extension",
    summary:
      "Creator and publisher of a developer inspection extension combining 1-click DOM outlining, pixel rulers, live CSS/Tailwind/React/Vue export, WCAG contrast checking, 173+ local tech stack detection, SEO/A11y/Web Vitals audits, and screenshots—with 100% local page inspection and narrow on-demand permissions.",
    links: [
      { label: "Product Site", href: "https://borderly.abhxy.com" },
      {
        label: "Chrome Web Store",
        href: "https://chromewebstore.google.com/detail/gmippanehibodbgdfnhepmdcmdninkac?utm_source=item-share-cb",
      },
      {
        label: "Case Study",
        href: "https://abhxy.com/work/borderly-chrome-extension",
      },
    ],
  },
  {
    name: "Marine Part System",
    tag: "Next.js 16 · Headless WooCommerce",
    summary:
      "Sole lead engineer across 516+ commits and 4 European locales (EN/DE/NL/ES). Cut cached storefront TTFB from >1.8s to <120ms, built custom EU B2B VIES reverse-charge VAT plugins, edge crawler guards, and timing-safe order-key authorization.",
    links: [
      { label: "Live Storefront", href: "https://marinepartsystem.com" },
      {
        label: "Case Study",
        href: "https://abhxy.com/work/marine-part-system",
      },
    ],
  },
  {
    name: "Province Immigration",
    tag: "Payload CMS 3 · Next.js 15 · PostgreSQL",
    summary:
      "Lead migration and platform engineer. Built 33 Payload CMS collections on PostgreSQL + S3, 13 immigration points calculators, 19 custom admin CSV export dashboards, on-demand ISR revalidation, and 159 legacy 301 redirects.",
    links: [
      { label: "Live Platform", href: "https://provinceimmigration.com" },
      {
        label: "Case Study",
        href: "https://abhxy.com/work/province-immigration",
      },
    ],
  },
];

const SHIPPED_PROJECTS = [
  {
    name: "Crypto Trading Platform Prototype",
    stack: "SvelteKit 5 · Hyperliquid API · Turnkey · Drizzle ORM",
    href: "https://enigma-terminal-sveltekit-hl-prototype.onrender.com/",
  },
  {
    name: "NRH Books Accounting Web App",
    stack: "Next.js · tRPC · Auth.js · React Query · Drizzle ORM",
    href: "https://nrhbooks.com",
  },
  {
    name: "Glamoury Touch",
    stack: "React · Next.js · Tailwind CSS",
    href: "https://www.glamourytouch.com",
  },
  {
    name: "A-star Tours",
    stack: "React · Next.js · Tailwind CSS · Brevo API",
    href: "https://www.samedaytajtour.com/",
  },
  {
    name: "The Xpert Painting",
    stack: "React · Next.js · Tailwind CSS · Brevo API",
    href: "https://www.thexpertpainting.com",
  },
  {
    name: "ECOM Frontend",
    stack: "React · Next.js · Node.js · PostgreSQL · Tailwind CSS",
    href: "https://fits-ecom.vercel.app/",
  },
];

const LAB_MODULES = [
  {
    name: "Functional Core",
    path: "lib/rate-limiter/core/sliding-log.ts",
    desc: "Pure, side-effect-free SlidingLog.prune and SlidingLog.evaluate with exact millisecond Retry-After math.",
  },
  {
    name: "Imperative Shell",
    path: "lib/rate-limiter/core/limiter.ts",
    desc: "SlidingWindowRateLimiter validates inputs, brands keys/timestamps, coordinates storage, and supports failOpen.",
  },
  {
    name: "Memory & Redis Storage",
    path: "lib/rate-limiter/storage/",
    desc: "MemoryStorage uses Map + automatic GC; RedisStorage runs an atomic Lua ZSET script.",
  },
  {
    name: "HTTP API Route",
    path: "app/api/check/route.ts",
    desc: "POST, GET, and DELETE /api/check with X-RateLimit-* and Retry-After RFC headers.",
  },
];

export function AboutContent() {
  return (
    <div className="max-w-5xl mx-auto px-3.5 sm:px-5 py-5 sm:py-8 space-y-5 sm:space-y-6 pb-12">
      {/* 1. Creator Hero Card */}
      <section className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-indigo-600 text-white font-bold text-lg flex items-center justify-center shadow-2xs shrink-0">
              AC
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Delhi, India · IST (UTC+5:30)
              </div>
              <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Abhay Chauhan
              </h1>
              <p className="mt-1 text-sm font-medium text-indigo-600">
                Manifest V3 Chrome Extension &amp; Next.js Full-Stack Engineer ·
                Creator of Borderly
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href="https://abhxy.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 text-xs font-semibold transition-colors shadow-2xs"
            >
              <span>Visit abhxy.com</span>
              <span aria-hidden="true">↗</span>
            </a>
            <a
              href="https://abhxy.com/hire"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 px-4 py-2 text-xs font-semibold transition-colors"
            >
              <span>Work Together</span>
            </a>
          </div>
        </div>

        <p className="mt-4 text-sm text-slate-600 leading-relaxed max-w-3xl">
          Independent full-stack JavaScript/TypeScript engineer serving global
          remote teams—building Manifest V3 Chrome extensions, multilingual
          headless WooCommerce / Next.js storefronts, Payload CMS platforms, and
          high-performance developer tools.
        </p>

        <div className="mt-5 pt-5 border-t border-slate-100 flex flex-wrap items-center gap-2">
          {[
            { label: "GitHub", href: "https://github.com/belikeabhayx" },
            {
              label: "LinkedIn",
              href: "https://www.linkedin.com/in/belikeabhayx",
            },
            { label: "X (@belikeabhayx)", href: "https://x.com/belikeabhayx" },
            { label: "abhay.jsx@gmail.com", href: "mailto:abhay.jsx@gmail.com" },
          ].map((item) => (
            <a
              key={item.label}
              href={item.href}
              target={item.href.startsWith("mailto:") ? undefined : "_blank"}
              rel={
                item.href.startsWith("mailto:")
                  ? undefined
                  : "noopener noreferrer"
              }
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100/80 hover:bg-slate-200/70 border border-slate-200/70 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors"
            >
              <span>{item.label}</span>
              {!item.href.startsWith("mailto:") && (
                <span className="text-slate-400" aria-hidden="true">
                  ↗
                </span>
              )}
            </a>
          ))}
        </div>
      </section>

      {/* 2. Core Specialties */}
      <section className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-7 shadow-2xs">
        <h2 className="text-base font-bold text-slate-900">
          Core Engineering Specialties
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mt-4">
          {SPECIALTIES.map((spec) => (
            <div
              key={spec.title}
              className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 flex flex-col"
            >
              <span className="self-start rounded-md bg-white border border-slate-200/80 px-2 py-0.5 text-[10px] font-mono text-indigo-600">
                {spec.badge}
              </span>
              <h3 className="mt-2.5 text-sm font-semibold text-slate-900">
                {spec.title}
              </h3>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                {spec.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Flagship Verifiable Proof */}
      <section className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-7 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900">
            Flagship Case Studies
          </h2>
          <a
            href="https://abhxy.com/work"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
          >
            View all work on abhxy.com ↗
          </a>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4">
          {FLAGSHIP_WORK.map((item) => (
            <div
              key={item.name}
              className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 flex flex-col justify-between gap-4"
            >
              <div>
                <span className="inline-block rounded-md bg-indigo-50 border border-indigo-200/70 px-2 py-0.5 text-[10px] font-medium text-indigo-700">
                  {item.tag}
                </span>
                <h3 className="mt-2 text-sm font-semibold text-slate-900">
                  {item.name}
                </h3>
                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                  {item.summary}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-200/70">
                {item.links.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg bg-white hover:bg-slate-100 border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-700 transition-colors"
                  >
                    {link.label} ↗
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Additional Shipped Projects */}
      <section className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-7 shadow-2xs">
        <h2 className="text-base font-bold text-slate-900">
          Additional Shipped Projects
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">
          {SHIPPED_PROJECTS.map((proj) => (
            <a
              key={proj.name}
              href={proj.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-indigo-300 p-4 transition-all flex flex-col justify-between gap-2"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-900 group-hover:text-indigo-700 transition-colors">
                    {proj.name}
                  </span>
                  <span className="text-xs text-slate-400 group-hover:text-indigo-500">
                    ↗
                  </span>
                </div>
                <p className="mt-1 font-mono text-[11px] text-slate-500">
                  {proj.stack}
                </p>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* 5. About This Project (Rate Limiter Lab) */}
      <section className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-7 shadow-2xs">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
              This Repository
            </span>
            <h2 className="mt-1.5 text-base font-bold text-slate-900">
              About Rate Limiter Lab (Sliding Window Log)
            </h2>
            <p className="mt-1 text-xs text-slate-500 max-w-2xl">
              An interactive visual simulator and production-ready Sliding
              Window Log implementation built with Next.js 16, React 19,
              TypeScript, and Redis Lua.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/how-it-works"
              className="rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 px-3.5 py-2 text-xs font-medium transition-colors"
            >
              Read How It Works
            </Link>
            <Link
              href="/"
              className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-2 text-xs font-semibold transition-colors shadow-2xs"
            >
              Open Simulator →
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
          {LAB_MODULES.map((mod) => (
            <div
              key={mod.name}
              className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5"
            >
              <div className="text-xs font-semibold text-slate-900">
                {mod.name}
              </div>
              <div className="mt-1 font-mono text-[10px] text-indigo-600 break-all">
                {mod.path}
              </div>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                {mod.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Availability & Contact Banner */}
      <section className="rounded-2xl bg-indigo-50/70 border border-indigo-200/80 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold text-slate-900">
            Availability &amp; Direct Contact
          </h2>
          <p className="mt-1 text-xs text-slate-600 leading-relaxed max-w-2xl">
            Working hours: 09:00–20:00 IST with daily live overlap for UK/EU
            teams and async-first delivery with morning overlap for US East
            Coast teams. Replies within 24 business hours.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <a
            href="mailto:abhay.jsx@gmail.com"
            className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 text-xs font-semibold transition-colors shadow-2xs"
          >
            Email abhay.jsx@gmail.com
          </a>
          <a
            href="https://abhxy.com/contact"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 px-3.5 py-2 text-xs font-semibold transition-colors"
          >
            Contact Page ↗
          </a>
        </div>
      </section>
    </div>
  );
}

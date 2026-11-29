import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import {
  AUTHOR_NAME,
  AUTHOR_TWITTER,
  AUTHOR_URL,
  SITE_NAME,
  SITE_URL,
} from "../lib/seo/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: "#4f46e5",
  colorScheme: "light",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — Interactive Sliding Window Log Simulator`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Interactive visual guide and live simulator for the Sliding Window Log rate limiter, built with Next.js, TypeScript, and Redis Lua.",
  applicationName: SITE_NAME,
  authors: [{ name: AUTHOR_NAME, url: AUTHOR_URL }],
  creator: AUTHOR_NAME,
  publisher: AUTHOR_NAME,
  keywords: [
    "Sliding Window Log",
    "Rate Limiter",
    "Rate Limiting Algorithm",
    "Redis Lua Rate Limiter",
    "Next.js Rate Limiter",
    "TypeScript",
    "Retry-After",
    "Abhay Chauhan",
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    siteName: SITE_NAME,
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    creator: AUTHOR_TWITTER,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full overflow-x-hidden antialiased`}
    >
      <body className="min-h-full lg:h-full w-full overflow-x-hidden lg:overflow-hidden flex flex-col bg-slate-50 text-slate-900 font-sans antialiased">
        {children}
      </body>
    </html>
  );
}

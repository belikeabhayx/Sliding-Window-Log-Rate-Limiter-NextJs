const rawUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://sliding-window-log.abhxy.com");

export const SITE_URL = rawUrl.replace(/\/+$/, "");
export const SITE_NAME = "Rate Limiter Lab";
export const AUTHOR_NAME = "Abhay Chauhan";
export const AUTHOR_URL = "https://abhxy.com";
export const AUTHOR_TWITTER = "@belikeabhayx";

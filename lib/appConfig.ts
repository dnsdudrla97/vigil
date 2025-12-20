export const APP_CONFIG = {
  name: "Mini App Safety Scanner",
  description: "Scan a mini app URL for risky signals. No wallet required.",
  iconUrl: "/brand/base-square-blue.png",
  splashBackgroundColor: "#ffffff",
} as const;

export const DEFAULT_SCAN_INPUT = "https://base.org";

export function getRootUrl(): string {
  const env =
    process.env.NEXT_PUBLIC_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : "http://localhost:3000");

  try {
    return new URL(env).toString().replace(/\/$/, "");
  } catch {
    return `https://${env}`.replace(/\/$/, "");
  }
}

import { APP_CONFIG, getRootUrl } from "@/lib/appConfig";

export async function GET() {
  const rootUrl = getRootUrl();
  const iconUrl = new URL(APP_CONFIG.iconUrl, rootUrl).toString();
  const heroImageUrl = new URL("/brand/vigil-hero-1200x630.png", rootUrl).toString();
  const ogImageUrl = new URL("/brand/vigil-og-1200x630.png", rootUrl).toString();
  const noindex = process.env.MINIAPP_NOINDEX === "true";

  const accountAssociation = {
    header: "eyJmaWQiOjE4OTU5MCwidHlwZSI6ImN1c3RvZHkiLCJrZXkiOiIweDM3YjdFN0YwYjc1NzQ2NjQwOGZCMUREMmM3N2ZCYzEyZjVjNDRDNzQifQ",
    payload: "eyJkb21haW4iOiJ2aWdpbC13ZWxkLnZlcmNlbC5hcHAifQ",
    signature: "T9f8ALu24RbNPvz5Ggoyf/fq1k1gl3M/ZcNJ5oiSsgIPwGTs6LUWNe8WSminrTdCSWBmkKuotV4e36XuJAIedBw=",
  };

  return Response.json({
    accountAssociation,
    miniapp: {
      version: "1",
      name: APP_CONFIG.name,
      subtitle: "Scan before you trust",
      description: APP_CONFIG.description,
      iconUrl,
      homeUrl: rootUrl,
      splashImageUrl: iconUrl,
      splashBackgroundColor: APP_CONFIG.splashBackgroundColor,
      heroImageUrl,
      screenshotUrls: [heroImageUrl],
      primaryCategory: "utility",
      tags: ["security", "miniapp", "scanner"],
      tagline: "Scan before you approve",
      ogTitle: APP_CONFIG.name,
      ogDescription: "Scan mini apps and review risky signals before approving transactions.",
      ogImageUrl,
      canonicalDomain: new URL(rootUrl).hostname,
      requiredChains: ["eip155:8453"],
      requiredCapabilities: ["actions.ready"],
      noindex,
    },
  });
}

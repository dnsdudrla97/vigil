import { APP_CONFIG, getRootUrl } from "@/lib/appConfig";

export async function GET() {
  const rootUrl = getRootUrl();
  const iconUrl = new URL(APP_CONFIG.iconUrl, rootUrl).toString();
  const heroImageUrl = new URL("/brand/vigil-logo-5.svg", rootUrl).toString();
  const noindex = process.env.MINIAPP_NOINDEX === "true";

  const accountAssociation = {
    header: process.env.FARCASTER_ACCOUNT_ASSOCIATION_HEADER ?? "",
    payload: process.env.FARCASTER_ACCOUNT_ASSOCIATION_PAYLOAD ?? "",
    signature: process.env.FARCASTER_ACCOUNT_ASSOCIATION_SIGNATURE ?? "",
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
      ogImageUrl: heroImageUrl,
      canonicalDomain: new URL(rootUrl).hostname,
      requiredChains: ["eip155:8453"],
      requiredCapabilities: ["actions.ready"],
      noindex,
    },
  });
}

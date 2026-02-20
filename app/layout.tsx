import type { Metadata } from "next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";
import { APP_CONFIG, getRootUrl } from "@/lib/appConfig";
import "./globals.css";

const rootUrl = getRootUrl();
const iconUrl = new URL(APP_CONFIG.iconUrl, rootUrl).toString();
const ogImageUrl = new URL("/brand/vigil-og-1200x630.png", rootUrl).toString();

export const metadata: Metadata = {
  title: APP_CONFIG.name,
  description: APP_CONFIG.description,
  metadataBase: new URL(rootUrl),
  icons: {
    icon: APP_CONFIG.iconUrl,
  },
  openGraph: {
    title: APP_CONFIG.name,
    description: APP_CONFIG.description,
    images: [ogImageUrl],
  },
  twitter: {
    card: "summary_large_image",
    title: APP_CONFIG.name,
    description: APP_CONFIG.description,
    images: [ogImageUrl],
  },
  other: {
    "base:app_id": "694790e0d19763ca26ddc7db",
    "fc:miniapp": JSON.stringify({
      version: "next",
      imageUrl: ogImageUrl,
      button: {
        title: "Scan Mini App",
        action: {
          type: "launch_frame",
          name: APP_CONFIG.name,
          url: rootUrl,
          splashImageUrl: iconUrl,
          splashBackgroundColor: APP_CONFIG.splashBackgroundColor,
        },
      },
    }),
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}

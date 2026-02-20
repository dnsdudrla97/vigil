import type { Metadata, Viewport } from "next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";
import { APP_CONFIG, getRootUrl } from "@/lib/appConfig";
import "./globals.css";

const rootUrl = getRootUrl();
const iconUrl = new URL(APP_CONFIG.iconUrl, rootUrl).toString();
const ogImageUrl = new URL("/brand/vigil-og-1200x630.png", rootUrl).toString();

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0a0b0d",
  colorScheme: "dark",
};

export const metadata: Metadata = {
  title: {
    default: APP_CONFIG.name,
    template: "%s | vigil",
  },
  description: APP_CONFIG.description,
  applicationName: APP_CONFIG.name,
  metadataBase: new URL(rootUrl),
  alternates: {
    canonical: "/",
  },
  keywords: [
    "mini app security",
    "farcaster mini app",
    "base mini app",
    "web3 security scanner",
    "manifest validator",
    "wallet safety",
  ],
  category: "security",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: APP_CONFIG.iconUrl,
  },
  openGraph: {
    type: "website",
    url: rootUrl,
    siteName: APP_CONFIG.name,
    title: APP_CONFIG.name,
    description: APP_CONFIG.description,
    images: [ogImageUrl],
  },
  twitter: {
    card: "summary_large_image",
    creator: "@zer0luck",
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
  const webApplicationJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: APP_CONFIG.name,
    description: APP_CONFIG.description,
    url: rootUrl,
    applicationCategory: "SecurityApplication",
    operatingSystem: "Web",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    publisher: {
      "@type": "Person",
      name: "zer0luck",
      url: "https://x.com/zer0luck",
    },
  };

  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(webApplicationJsonLd),
          }}
        />
        {children}
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}

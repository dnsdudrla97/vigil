import type { Metadata } from "next";
import { APP_CONFIG, getRootUrl } from "@/lib/appConfig";
import { Providers } from "./providers";
import "./globals.css";

const rootUrl = getRootUrl();
const iconUrl = new URL(APP_CONFIG.iconUrl, rootUrl).toString();
const ogImageUrl = new URL("/brand/base-lockup-2color.png", rootUrl).toString();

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
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

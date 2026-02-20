import type { MetadataRoute } from "next";
import { getRootUrl } from "@/lib/appConfig";

export default function robots(): MetadataRoute.Robots {
  const rootUrl = getRootUrl();

  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${rootUrl}/sitemap.xml`,
    host: rootUrl,
  };
}

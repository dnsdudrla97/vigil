import type { MetadataRoute } from "next";
import { getRootUrl } from "@/lib/appConfig";

export default function sitemap(): MetadataRoute.Sitemap {
  const rootUrl = getRootUrl();
  const lastModified = new Date();

  return [
    {
      url: rootUrl,
      lastModified,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${rootUrl}/terms`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];
}

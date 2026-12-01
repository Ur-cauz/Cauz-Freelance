import type { MetadataRoute } from "next";
import { site } from "@/lib/content";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/client-status"] }],
    sitemap: `${site.seo.url}/sitemap.xml`
  };
}

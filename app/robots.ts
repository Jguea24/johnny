import type { MetadataRoute } from "next";
import { getConfiguredSiteUrl } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getConfiguredSiteUrl();
  return {
    rules: {
      userAgent: "*",
      disallow: ["/admin", "/auth", "/citas", "/mis-solicitudes", "/perfil"],
    },
    sitemap: siteUrl ? new URL("/sitemap.xml", siteUrl).href : undefined,
  };
}

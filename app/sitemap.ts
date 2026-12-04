import type { MetadataRoute } from "next";
import { getPublicProjects, getPublicServices } from "@/lib/portfolio";
import { getConfiguredSiteUrl } from "@/lib/site-url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getConfiguredSiteUrl();
  if (!siteUrl) return [];
  const [services, digitalServices, projects] = await Promise.all([
    getPublicServices(),
    getPublicServices("DIGITAL"),
    getPublicProjects(),
  ]);
  return [
    "/",
    "/servicios",
    "/servicios-digitales",
    "/proyectos",
    "/contacto",
    ...[...services.data, ...digitalServices.data].map(({ slug }) => `/servicios/${encodeURIComponent(slug)}`),
    ...projects.data.map(({ slug }) => `/proyectos/${encodeURIComponent(slug)}`),
  ].map((path) => ({ url: new URL(path, siteUrl).href }));
}

import type { MetadataRoute } from "next";
import { getProjects, getProducts, getServices } from "@/lib/queries";
import { getSettings } from "@/lib/settings";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const settings = await getSettings();
  const base = settings.seo.siteUrl.replace(/\/$/, "");
  const [services, projects, products] = await Promise.all([getServices(), getProjects(), getProducts()]);

  const staticRoutes = ["", "/services", "/portfolio", "/shop", "/training", "/faq", "/gallery", "/terms", "/about", "/contact", "/track", "/cart", "/checkout"];

  return [
    ...staticRoutes.map((route) => ({
      url: `${base}${route}`,
      lastModified: new Date(),
      changeFrequency: route === "" ? ("daily" as const) : ("weekly" as const),
      priority: route === "" ? 1 : 0.7,
    })),
    ...services.map((service) => ({
      url: `${base}/services/${service.slug}`,
      lastModified: service.updatedAt ?? new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...projects.map((project) => ({
      url: `${base}/portfolio/${project.slug}`,
      lastModified: project.updatedAt ?? new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...products.map((product) => ({
      url: `${base}/shop/${product.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.65,
    })),
  ];
}

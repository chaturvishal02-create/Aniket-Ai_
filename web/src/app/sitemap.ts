import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "https://aniket-ai.vercel.app");
  const routes = ["", "/history", "/about", "/contact", "/settings"];
  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: "2026-12-05",
    changeFrequency: "weekly",
    priority: route === "" ? 1 : 0.8,
  }));
}


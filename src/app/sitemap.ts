import type { MetadataRoute } from "next";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://indoraajje.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    { path: "", priority: 1.0, changeFrequency: "weekly" as const },
    { path: "/about", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/rates", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/track", priority: 0.9, changeFrequency: "daily" as const },
    { path: "/faq", priority: 0.7, changeFrequency: "monthly" as const },
    { path: "/contact", priority: 0.7, changeFrequency: "monthly" as const },
    { path: "/policy/terms-conditions-of-service", priority: 0.3, changeFrequency: "yearly" as const },
    { path: "/policy/privacy-policy", priority: 0.3, changeFrequency: "yearly" as const },
    { path: "/policy/cookies-policy", priority: 0.3, changeFrequency: "yearly" as const },
  ];

  return routes.map((route) => ({
    url: `${BASE_URL}${route.path}`,
    lastModified: new Date("2026-12-01"),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}

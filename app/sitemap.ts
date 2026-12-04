import type { MetadataRoute } from "next";

import { features } from "@/lib/features";
import { siteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const routes = [
    { path: "", priority: 1, changeFrequency: "weekly" as const },
    { path: "/katalog", priority: 0.9, changeFrequency: "weekly" as const },
    ...(features.events
      ? [
          {
            path: "/pesan-paket",
            priority: 0.9,
            changeFrequency: "monthly" as const,
          },
        ]
      : []),
    ...(features.gallery
      ? [
          {
            path: "/galeri-acara",
            priority: 0.8,
            changeFrequency: "weekly" as const,
          },
        ]
      : []),
    ...(features.b2b
      ? [
          {
            path: "/instansi",
            priority: 0.8,
            changeFrequency: "monthly" as const,
          },
        ]
      : []),
    ...(features.priceList
      ? [
          {
            path: "/daftar-harga",
            priority: 0.7,
            changeFrequency: "monthly" as const,
          },
        ]
      : []),
    { path: "/tentang", priority: 0.6, changeFrequency: "yearly" as const },
    ...(features.faq
      ? [
          {
            path: "/faq",
            priority: 0.6,
            changeFrequency: "monthly" as const,
          },
        ]
      : []),
    {
      path: "/kebijakan-privasi",
      priority: 0.3,
      changeFrequency: "yearly" as const,
    },
  ];

  return routes.map((route) => ({
    url: `${base}${route.path}`,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}

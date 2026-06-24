import type { MetadataRoute } from "next";
import { getProducts, getCategories } from "@/lib/db";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://r-fasad.vercel.app";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/catalog`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/contacts`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/delivery`, changeFrequency: "monthly", priority: 0.4 },
  ];

  try {
    const [products, categories] = await Promise.all([getProducts(), getCategories()]);

    const categoryPages: MetadataRoute.Sitemap = categories.map((c) => ({
      url: `${SITE_URL}/catalog?category=${c.slug}`,
      changeFrequency: "weekly",
      priority: 0.7,
    }));

    const productPages: MetadataRoute.Sitemap = products.map((p) => ({
      url: `${SITE_URL}/product/${p.id}`,
      lastModified: p.created_at ? new Date(p.created_at) : undefined,
      changeFrequency: "weekly",
      priority: 0.6,
    }));

    return [...staticPages, ...categoryPages, ...productPages];
  } catch {
    // DB unavailable (e.g. at build time without DATABASE_URL) → static pages only.
    return staticPages;
  }
}

import type { MetadataRoute } from "next";
import { locales } from "@/lib/i18n";
import { getCategories, getProducts, getPosts } from "@/lib/store";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, products, posts] = await Promise.all([getCategories(), getProducts(), getPosts()]);

  const staticPaths: { path: string; priority: number; changeFrequency: "weekly" | "monthly" }[] = [
    { path: "", priority: 1, changeFrequency: "weekly" },
    { path: "/urunlerimiz", priority: 0.9, changeFrequency: "weekly" },
    { path: "/blog", priority: 0.6, changeFrequency: "weekly" },
    { path: "/hakkimizda", priority: 0.5, changeFrequency: "monthly" },
    { path: "/misyon-vizyon", priority: 0.4, changeFrequency: "monthly" },
    { path: "/iletisim", priority: 0.6, changeFrequency: "monthly" },
  ];

  const entries: { path: string; priority: number; changeFrequency: "weekly" | "monthly"; lastModified?: Date }[] = [
    ...staticPaths,
    ...categories.map((c) => ({ path: `/urunlerimiz/${c.slug}`, priority: 0.8, changeFrequency: "weekly" as const })),
    ...products.map((p) => ({ path: `/urun/${p.slug}`, priority: 0.7, changeFrequency: "weekly" as const })),
    ...posts.map((p) => ({ path: `/blog/${p.slug}`, priority: 0.6, changeFrequency: "monthly" as const, lastModified: new Date(p.date) })),
  ];

  return entries.flatMap((entry) =>
    locales.map((locale) => ({
      url: `${SITE_URL}/${locale}${entry.path}`,
      lastModified: entry.lastModified ?? new Date(),
      changeFrequency: entry.changeFrequency,
      priority: entry.priority,
      alternates: {
        languages: Object.fromEntries([
          ...locales.map((l) => [l, `${SITE_URL}/${l}${entry.path}`]),
          ["x-default", `${SITE_URL}/tr${entry.path}`],
        ]),
      },
    })),
  );
}

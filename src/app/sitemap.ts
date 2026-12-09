import { MetadataRoute } from "next";
import { getBlogPostsMerged } from "@/lib/portfolioStore";

export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://prateekdev.me";

  const posts = await getBlogPostsMerged();

  const blogEntries: MetadataRoute.Sitemap = posts.map((post) => {
    let dateStr = new Date().toISOString();
    try {
      const parsed = new Date(post.publishedAt);
      if (!isNaN(parsed.getTime())) {
        dateStr = parsed.toISOString();
      }
    } catch {
      // keep fallback
    }

    return {
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: dateStr,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    };
  });

  return [
    {
      url: baseUrl,
      lastModified: new Date().toISOString(),
      changeFrequency: "weekly" as const,
      priority: 1.0,
    },
    {
      url: `${baseUrl}/projects`,
      lastModified: new Date().toISOString(),
      changeFrequency: "weekly" as const,
      priority: 0.85,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: new Date().toISOString(),
      changeFrequency: "daily" as const,
      priority: 0.95,
    },
    {
      url: `${baseUrl}/cli`,
      lastModified: new Date().toISOString(),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date().toISOString(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
    ...blogEntries,
  ];
}

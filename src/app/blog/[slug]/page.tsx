import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllBlogSlugs } from "@/lib/blogs";
import {
  getBlogPostMergedBySlug,
  getBlogPostsMerged,
  getProfileContent,
} from "@/lib/portfolioStore";
import { BlogArticleClient } from "@/components/sections/BlogArticleClient";

export const revalidate = 60;
export const dynamicParams = true;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://prateekdev.me";

// Pre-render all blog slugs (including Firestore-managed posts) for instant load & SEO indexation
export async function generateStaticParams() {
  const slugSet = new Set<string>(getAllBlogSlugs());
  try {
    const posts = await getBlogPostsMerged();
    for (const post of posts) {
      if (post.slug) slugSet.add(post.slug);
    }
  } catch {
    // Fall back to bundled static slugs when remote store is unavailable during build
  }
  return Array.from(slugSet).map((slug) => ({ slug }));
}

// Generate dynamic SEO metadata for each article
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPostMergedBySlug(slug);

  if (!post) {
    return {
      title: "Article Not Found",
      description: "The requested technical article could not be found.",
    };
  }

  const postUrl = `${siteUrl}/blog/${slug}`;
  const ogImageUrl = `${siteUrl}/api/og?title=${encodeURIComponent(
    post.title,
  )}&desc=${encodeURIComponent(post.excerpt)}&tags=${encodeURIComponent(
    post.tags.join(","),
  )}&readTime=${encodeURIComponent(post.readingTime || "")}&type=blog`;

  return {
    title: post.title,
    description: post.excerpt,
    keywords: [
      ...post.tags,
      "Software Engineering",
      "System Architecture",
      "Algorithms",
      "Prateek Singh",
      "AgentEO",
    ],
    authors: [{ name: post.author, url: siteUrl }],
    creator: post.author,
    publisher: "Prateek Singh",
    alternates: {
      canonical: postUrl,
    },
    openGraph: {
      type: "article",
      locale: "en_US",
      url: postUrl,
      title: post.title,
      description: post.excerpt,
      siteName: "Prateek Singh | Engineering Journal",
      publishedTime: post.publishedAt,
      modifiedTime: post.publishedAt,
      authors: [post.author],
      section: "Software Engineering",
      tags: post.tags,
      images: [
        {
          url: ogImageUrl,
          secureUrl: ogImageUrl,
          width: 1200,
          height: 630,
          type: "image/png",
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: [ogImageUrl],
      creator: "@RajawatPrateek",
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, profile] = await Promise.all([
    getBlogPostMergedBySlug(slug),
    getProfileContent(),
  ]);

  if (!post) {
    notFound();
  }

  const postUrl = `${siteUrl}/blog/${slug}`;
  const ogImageUrl = `${siteUrl}/api/og?title=${encodeURIComponent(
    post.title,
  )}&desc=${encodeURIComponent(post.excerpt)}&tags=${encodeURIComponent(
    post.tags.join(","),
  )}&readTime=${encodeURIComponent(post.readingTime || "")}&type=blog`;

  // Schema.org TechArticle & BlogPosting structured data for Google Rich Results & AI Search Engine Crawlers (AgentEO)
  const techArticleJsonLd = {
    "@context": "https://schema.org",
    "@type": ["BlogPosting", "TechArticle"],
    headline: post.title,
    alternativeHeadline: post.excerpt,
    description: post.excerpt,
    image: [ogImageUrl],
    author: {
      "@type": "Person",
      name: post.author,
      url: siteUrl,
      sameAs: [
        "https://github.com/PrateekSingh2",
        "https://leetcode.com/u/prateek_singh7/",
        "https://www.codechef.com/users/nice_trail_87",
        "https://codeforces.com/profile/RajawatPrateekSingh",
        "https://www.geeksforgeeks.org/profile/rajawatprateeksingh",
      ],
    },
    publisher: {
      "@type": "Person",
      name: "Prateek Singh",
      url: siteUrl,
      image:
        profile.avatarUrl ||
        "https://res.cloudinary.com/dmmv8phgq/image/upload/v1796792595/portfolio/profile/ogjsp9uasepe5bikquur.png",
    },
    datePublished: post.publishedAt,
    dateModified: post.publishedAt,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": postUrl,
    },
    keywords: post.tags.join(", "),
    proficiencyLevel: "Expert",
    inLanguage: "en-US",
    articleSection: "Software Engineering & Distributed Systems",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(techArticleJsonLd) }}
      />
      <BlogArticleClient post={post} profileAvatarUrl={profile.avatarUrl} />
    </>
  );
}

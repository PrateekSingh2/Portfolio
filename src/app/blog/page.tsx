import type { Metadata } from "next";
import { getBlogPostsMerged, getProfileContent } from "@/lib/portfolioStore";
import { BlogListClient } from "@/components/sections/BlogListClient";

export const revalidate = 60;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://prateekdev.me";

const ogUrl = `${siteUrl}/api/og?title=${encodeURIComponent("Technical Articles & Engineering Deep Dives")}&type=blog&desc=${encodeURIComponent("Distributed systems, database schema migrations, observability architectures, and algorithmic problem solving.")}`;

export const metadata: Metadata = {
  title: "Blog Posts",
  description:
    "Technical articles and deep dives into distributed systems, database schema migrations, observability architectures, and algorithmic problem solving by Prateek Singh.",
  openGraph: {
    title: "Blog Posts | Prateek Singh",
    description:
      "Technical engineering journal: distributed systems, database migrations, observability, and algorithmic problem solving.",
    url: `${siteUrl}/blog`,
    type: "website",
    images: [
      {
        url: ogUrl,
        secureUrl: ogUrl,
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "Prateek Singh Technical Blog",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Blog Posts | Prateek Singh",
    description:
      "Technical articles on distributed systems, database migrations, and algorithmic problem solving.",
    images: [ogUrl],
  },
};

export default async function BlogPage() {
  const [posts, profile] = await Promise.all([
    getBlogPostsMerged(),
    getProfileContent(),
  ]);
  return (
    <BlogListClient initialPosts={posts} profileAvatarUrl={profile.avatarUrl} />
  );
}

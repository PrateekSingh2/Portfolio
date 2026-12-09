import type { Metadata } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://prateeksingh.dev";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Engineering case studies and software projects by Prateek Singh: AlgoLib, DecodeLabs, FormForge, distributed engines, and AI applications.",
  openGraph: {
    title: "Projects | Prateek Singh",
    description:
      "Explore software systems, full-stack architectures, algorithms, and cloud deployments by Prateek Singh.",
    url: `${siteUrl}/projects`,
    type: "website",
    images: [
      {
        url: "https://res.cloudinary.com/dmmv8phgq/image/upload/v1796792595/portfolio/profile/ogjsp9uasepe5bikquur.png",
        width: 800,
        height: 800,
        alt: "Prateek Singh Projects",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Projects | Prateek Singh",
    description:
      "Engineering case studies and software projects by Prateek Singh.",
    images: [
      "https://res.cloudinary.com/dmmv8phgq/image/upload/v1796792595/portfolio/profile/ogjsp9uasepe5bikquur.png",
    ],
  },
};

export default function ProjectsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

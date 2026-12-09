import { firestoreGetDoc, firestoreListDocs } from "./firestoreRest";
import {
  DEFAULT_PROFILE_CONTENT,
  type ProfileContent,
} from "./portfolioDefaults";
import { PROJECTS_DATA, type Project } from "./projectsData";
import { getAllBlogPosts, type BlogPost } from "./blogs";

export interface ManagedProject extends Project {
  order?: number;
}

export interface ManagedBlogPost extends BlogPost {
  published?: boolean;
  coverImage?: string;
}

function estimateReadingTime(content: string): string {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.ceil(words / 200))} min`;
}

export async function getProfileContent(options?: {
  noCache?: boolean;
  idToken?: string;
}): Promise<ProfileContent> {
  const doc = await firestoreGetDoc<Partial<ProfileContent>>(
    "portfolio",
    "profile",
    {
      tags: options?.noCache ? undefined : ["portfolio-profile"],
      revalidate: options?.noCache ? false : 60,
      idToken: options?.idToken,
    },
  );

  if (!doc) return DEFAULT_PROFILE_CONTENT;

  return {
    ...DEFAULT_PROFILE_CONTENT,
    ...doc,
    titles:
      Array.isArray(doc.titles) && doc.titles.length > 0
        ? doc.titles
        : DEFAULT_PROFILE_CONTENT.titles,
    bioBullets: Array.isArray(doc.bioBullets)
      ? doc.bioBullets
      : DEFAULT_PROFILE_CONTENT.bioBullets,
    experiences: Array.isArray(doc.experiences)
      ? doc.experiences
      : DEFAULT_PROFILE_CONTENT.experiences,
    educations: Array.isArray(doc.educations)
      ? doc.educations
      : DEFAULT_PROFILE_CONTENT.educations,
    skills: Array.isArray(doc.skills)
      ? doc.skills
      : DEFAULT_PROFILE_CONTENT.skills,
  };
}

export async function getProjectsList(options?: {
  noCache?: boolean;
  idToken?: string;
}): Promise<ManagedProject[]> {
  const docs = await firestoreListDocs<ManagedProject>("projects", {
    tags: options?.noCache ? undefined : ["projects"],
    revalidate: options?.noCache ? false : 60,
    idToken: options?.idToken,
  });

  if (!docs || docs.length === 0) {
    return PROJECTS_DATA.map((p, idx) => ({ ...p, order: idx + 1 }));
  }

  return docs
    .map((d, idx): ManagedProject => ({
      id: d.id || d._docId,
      title: d.title || "Untitled Project",
      shortDesc: d.shortDesc || "",
      description: d.description || "",
      challenges: d.challenges || "",
      metrics: d.metrics || "",
      tech: Array.isArray(d.tech) ? d.tech : [],
      github: d.github || "",
      live: d.live || "",
      linkedin: d.linkedin || "",
      category: d.category === "AI/ML/DL" ? "AI/ML/DL" : "WebDev",
      thumbnail:
        d.thumbnail ||
        "https://res.cloudinary.com/dmmv8phgq/image/upload/v1796756216/portfolio/projects/oloxy16u0uor7y9py6cf.png",
      featured: Boolean(d.featured),
      order: typeof d.order === "number" ? d.order : idx + 1,
    }))
    .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
}

export async function getBlogPostsMerged(options?: {
  includeDrafts?: boolean;
  noCache?: boolean;
  idToken?: string;
}): Promise<ManagedBlogPost[]> {
  const remoteDocs = await firestoreListDocs<Partial<ManagedBlogPost>>(
    "blogs",
    {
      tags: options?.noCache ? undefined : ["blogs"],
      revalidate: options?.noCache ? false : 60,
      idToken: options?.idToken,
    },
  );

  let posts: ManagedBlogPost[];

  if (!remoteDocs || remoteDocs.length === 0) {
    posts = getAllBlogPosts().map((p) => ({
      ...p,
      published: true,
    }));
  } else {
    posts = remoteDocs
      .map((doc): ManagedBlogPost | null => {
        const slug = doc.slug || doc._docId;
        if (!slug) return null;
        const content = doc.content || "";
        return {
          slug,
          title: doc.title || slug,
          excerpt: doc.excerpt || "",
          author: doc.author || "Prateek Singh",
          authorAvatar:
            doc.authorAvatar ||
            "https://res.cloudinary.com/dmmv8phgq/image/upload/v1796792595/portfolio/profile/ogjsp9uasepe5bikquur.png",
          authorBio: doc.authorBio,
          publishedAt: doc.publishedAt || new Date().toISOString().slice(0, 10),
          readingTime: doc.readingTime || estimateReadingTime(content),
          tags: Array.isArray(doc.tags) ? doc.tags : [],
          content,
          wordCount: content.trim().split(/\s+/).filter(Boolean).length,
          published: doc.published !== false,
          coverImage: doc.coverImage || "",
        };
      })
      .filter((p): p is ManagedBlogPost => p !== null);
  }

  const merged = posts.filter((p) =>
    options?.includeDrafts ? true : p.published !== false,
  );

  return merged.sort((a, b) => {
    const dateA = new Date(a.publishedAt).getTime();
    const dateB = new Date(b.publishedAt).getTime();
    if (isNaN(dateA) || isNaN(dateB)) return 0;
    return dateB - dateA;
  });
}

export async function getBlogPostMergedBySlug(
  slug: string,
  options?: { includeDrafts?: boolean },
): Promise<ManagedBlogPost | null> {
  const all = await getBlogPostsMerged({
    includeDrafts: options?.includeDrafts,
  });
  return all.find((p) => p.slug === slug) || null;
}

import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { verifyAdminRequest } from "@/lib/adminAuth";
import { firestoreDeleteDoc, firestoreSetDoc } from "@/lib/firestoreRest";
import { getBlogPostsMerged, type ManagedBlogPost } from "@/lib/portfolioStore";

export const dynamic = "force-dynamic";

function slugifySlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function calculateReadingTime(content: string): string {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.ceil(words / 200))} min`;
}

export async function GET(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const posts = await getBlogPostsMerged({
    includeDrafts: true,
    noCache: true,
    idToken: auth.admin.idToken,
  });
  return NextResponse.json({ posts });
}

export async function PUT(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const body = (await req.json()) as { post?: ManagedBlogPost };
    const post = body?.post;
    if (!post || !post.title) {
      return NextResponse.json(
        { error: "Blog post title is required." },
        { status: 400 },
      );
    }

    const slug = slugifySlug(post.slug || post.title) || `post-${Date.now()}`;
    const content = post.content || "";
    const wordCount = content.trim().split(/\s+/).filter(Boolean).length;

    const payload: Record<string, unknown> = {
      slug,
      title: post.title.trim(),
      excerpt: post.excerpt || "",
      author: post.author || "Prateek Singh",
      authorAvatar:
        post.authorAvatar ||
        "https://res.cloudinary.com/dmmv8phgq/image/upload/v1796792595/portfolio/profile/ogjsp9uasepe5bikquur.png",
      publishedAt: post.publishedAt || new Date().toISOString().slice(0, 10),
      readingTime: post.readingTime || calculateReadingTime(content),
      tags: Array.isArray(post.tags) ? post.tags : [],
      content,
      wordCount,
      published: post.published !== false,
      coverImage: post.coverImage || "",
      updatedAt: new Date().toISOString(),
    };

    const result = await firestoreSetDoc(
      "blogs",
      slug,
      payload,
      auth.admin.idToken,
    );

    if (!result.ok) {
      return NextResponse.json(
        { error: result.error || "Failed to save blog post." },
        { status: 500 },
      );
    }

    revalidateTag("blogs", "max");
    revalidatePath("/blog");
    revalidatePath(`/blog/${slug}`);
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ ok: true, post: payload });
  } catch (err) {
    console.error("PUT /api/admin/blogs error:", err);
    return NextResponse.json(
      { error: "Failed to save blog post." },
      { status: 500 },
    );
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const slug = req.nextUrl.searchParams.get("slug")?.trim();
  if (!slug) {
    return NextResponse.json(
      { error: "Missing blog slug parameter." },
      { status: 400 },
    );
  }

  const result = await firestoreDeleteDoc("blogs", slug, auth.admin.idToken);
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error || "Failed to delete blog post." },
      { status: 500 },
    );
  }

  revalidateTag("blogs", "max");
  revalidatePath("/blog");
  revalidatePath(`/blog/${slug}`);
  revalidatePath("/sitemap.xml");

  return NextResponse.json({ ok: true, slug });
}

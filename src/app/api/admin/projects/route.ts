import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { verifyAdminRequest } from "@/lib/adminAuth";
import { firestoreDeleteDoc, firestoreSetDoc } from "@/lib/firestoreRest";
import { getProjectsList, type ManagedProject } from "@/lib/portfolioStore";

export const dynamic = "force-dynamic";

function slugifyId(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function GET(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const projects = await getProjectsList({
    noCache: true,
    idToken: auth.admin.idToken,
  });
  return NextResponse.json({ projects });
}

export async function PUT(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const body = (await req.json()) as { project?: ManagedProject };
    const project = body?.project;
    if (!project || !project.title) {
      return NextResponse.json(
        { error: "Project title is required." },
        { status: 400 },
      );
    }

    const id =
      slugifyId(project.id || project.title) || `project-${Date.now()}`;
    const payload: Record<string, unknown> = {
      id,
      title: project.title.trim(),
      shortDesc: project.shortDesc || "",
      description: project.description || "",
      challenges: project.challenges || "",
      metrics: project.metrics || "",
      tech: Array.isArray(project.tech) ? project.tech : [],
      github: project.github || "",
      live: project.live || "",
      linkedin: project.linkedin || "",
      category: project.category === "AI/ML/DL" ? "AI/ML/DL" : "WebDev",
      thumbnail:
        project.thumbnail ||
        "https://res.cloudinary.com/dmmv8phgq/image/upload/v1796756216/portfolio/projects/oloxy16u0uor7y9py6cf.png",
      featured: Boolean(project.featured),
      order: typeof project.order === "number" ? project.order : 99,
      updatedAt: new Date().toISOString(),
    };

    const result = await firestoreSetDoc(
      "projects",
      id,
      payload,
      auth.admin.idToken,
    );

    if (!result.ok) {
      return NextResponse.json(
        { error: result.error || "Failed to save project." },
        { status: 500 },
      );
    }

    revalidateTag("projects", "max");
    revalidatePath("/projects");
    revalidatePath("/");

    return NextResponse.json({ ok: true, project: payload });
  } catch (err) {
    console.error("PUT /api/admin/projects error:", err);
    return NextResponse.json(
      { error: "Failed to save project." },
      { status: 500 },
    );
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const id = req.nextUrl.searchParams.get("id")?.trim();
  if (!id) {
    return NextResponse.json(
      { error: "Missing project id parameter." },
      { status: 400 },
    );
  }

  const result = await firestoreDeleteDoc("projects", id, auth.admin.idToken);
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error || "Failed to delete project." },
      { status: 500 },
    );
  }

  revalidateTag("projects", "max");
  revalidatePath("/projects");
  revalidatePath("/");

  return NextResponse.json({ ok: true, id });
}

import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { verifyAdminRequest } from "@/lib/adminAuth";
import { firestoreSetDoc } from "@/lib/firestoreRest";
import { getProfileContent } from "@/lib/portfolioStore";
import type { ProfileContent } from "@/lib/portfolioDefaults";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const profile = await getProfileContent({
    noCache: true,
    idToken: auth.admin.idToken,
  });
  return NextResponse.json({ profile });
}

export async function PUT(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const body = (await req.json()) as { profile?: ProfileContent };
    if (!body?.profile || typeof body.profile !== "object") {
      return NextResponse.json(
        { error: "Invalid profile payload." },
        { status: 400 },
      );
    }

    const payload: Record<string, unknown> = {
      ...body.profile,
      updatedAt: new Date().toISOString(),
      updatedBy: auth.admin.email,
    };

    const result = await firestoreSetDoc(
      "portfolio",
      "profile",
      payload,
      auth.admin.idToken,
    );

    if (!result.ok) {
      return NextResponse.json(
        { error: result.error || "Failed to save profile to Firestore." },
        { status: 500 },
      );
    }

    revalidateTag("portfolio-profile", "max");
    revalidatePath("/", "layout");
    revalidatePath("/blog");
    revalidatePath("/blog/[slug]", "page");

    return NextResponse.json({ ok: true, profile: body.profile });
  } catch (err) {
    console.error("PUT /api/admin/profile error:", err);
    return NextResponse.json(
      { error: "Failed to parse or save profile data." },
      { status: 500 },
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import {
  getConfiguredAdminEmail,
  getFirebaseApiKey,
  getFirebaseProjectId,
  verifyAdminRequest,
} from "@/lib/adminAuth";
import { firestoreGetDoc, firestoreListDocs } from "@/lib/firestoreRest";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if ("errorResponse" in auth) {
    return auth.errorResponse;
  }

  const projectId = getFirebaseProjectId();
  const apiKey = getFirebaseApiKey();
  const adminEmail = getConfiguredAdminEmail();

  const cloudinaryConfigured = Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
    (process.env.CLOUDINARY_UPLOAD_PRESET ||
      (process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET)),
  );

  const [profileDoc, projectDocs, blogDocs] = await Promise.all([
    firestoreGetDoc("portfolio", "profile", {
      idToken: auth.admin.idToken,
    }),
    firestoreListDocs("projects", {
      idToken: auth.admin.idToken,
    }),
    firestoreListDocs("blogs", {
      idToken: auth.admin.idToken,
    }),
  ]);

  return NextResponse.json({
    admin: {
      uid: auth.admin.uid,
      email: auth.admin.email,
    },
    config: {
      firebaseConfigured: Boolean(projectId && apiKey),
      adminEmailConfigured: Boolean(adminEmail),
      cloudinaryConfigured,
      cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME || "",
    },
    firestoreCounts: {
      hasProfile: Boolean(profileDoc),
      projects: projectDocs.length,
      blogs: blogDocs.length,
    },
  });
}

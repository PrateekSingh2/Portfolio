import { NextRequest, NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { verifyAdminRequest } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

export async function POST(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
  const baseFolder = (process.env.CLOUDINARY_UPLOAD_FOLDER || "portfolio")
    .trim()
    .replace(/^\/+|\/+$/g, "");

  const hasUnsigned = Boolean(cloudName && uploadPreset);
  const hasSigned = Boolean(cloudName && apiKey && apiSecret);

  if (!hasUnsigned && !hasSigned) {
    return NextResponse.json(
      {
        error:
          "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME and CLOUDINARY_UPLOAD_PRESET (or CLOUDINARY_API_KEY + CLOUDINARY_API_SECRET) in .env.",
      },
      { status: 503 },
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const subFolder = String(formData.get("folder") || "media")
      .replace(/[^a-zA-Z0-9_-]/g, "")
      .slice(0, 40);

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No image file provided." },
        { status: 400 },
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "Only image uploads are allowed." },
        { status: 400 },
      );
    }

    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: "Image exceeds 10MB size limit." },
        { status: 400 },
      );
    }

    const folder = subFolder ? `${baseFolder}/${subFolder}` : baseFolder;
    const uploadPayload = new FormData();
    uploadPayload.append("file", file);
    uploadPayload.append("cloud_name", cloudName!);
    uploadPayload.append("folder", folder);

    if (uploadPreset) {
      uploadPayload.append("upload_preset", uploadPreset);
    } else if (apiKey && apiSecret) {
      const timestamp = Math.floor(Date.now() / 1000);
      // Cloudinary signed upload signature: sorted params joined with '&' + api_secret
      const paramsToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
      const signature = createHash("sha1").update(paramsToSign).digest("hex");
      uploadPayload.append("api_key", apiKey);
      uploadPayload.append("timestamp", String(timestamp));
      uploadPayload.append("signature", signature);
    }

    const cloudRes = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(
        cloudName!,
      )}/image/upload`,
      {
        method: "POST",
        body: uploadPayload,
      },
    );

    const cloudJson = (await cloudRes.json()) as {
      secure_url?: string;
      public_id?: string;
      width?: number;
      height?: number;
      error?: { message?: string };
    };

    if (!cloudRes.ok || !cloudJson.secure_url) {
      return NextResponse.json(
        {
          error:
            cloudJson.error?.message || "Cloudinary rejected the image upload.",
        },
        { status: 502 },
      );
    }

    return NextResponse.json({
      url: cloudJson.secure_url,
      publicId: cloudJson.public_id,
      width: cloudJson.width,
      height: cloudJson.height,
    });
  } catch (err) {
    console.error("POST /api/admin/upload error:", err);
    return NextResponse.json(
      { error: "Failed to upload image to Cloudinary." },
      { status: 500 },
    );
  }
}

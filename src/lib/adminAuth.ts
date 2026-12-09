import { NextRequest, NextResponse } from "next/server";

export interface VerifiedAdmin {
  uid: string;
  email: string;
  idToken: string;
}

export function getConfiguredAdminEmail(): string {
  return (process.env.ADMIN_EMAIL || process.env.NEXT_PUBLIC_ADMIN_EMAIL || "")
    .trim()
    .toLowerCase();
}

export function getFirebaseApiKey(): string {
  return (
    process.env.FIREBASE_API_KEY ||
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY ||
    ""
  ).trim();
}

export function getFirebaseProjectId(): string {
  return (
    process.env.FIREBASE_PROJECT_ID ||
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ||
    ""
  ).trim();
}

/**
 * Verifies a Firebase ID token against Google Identity Toolkit and enforces
 * strict single-Gmail admin access from ADMIN_EMAIL / NEXT_PUBLIC_ADMIN_EMAIL.
 */
export async function verifyAdminRequest(
  req: NextRequest,
): Promise<{ admin: VerifiedAdmin } | { errorResponse: NextResponse }> {
  const adminEmail = getConfiguredAdminEmail();
  const apiKey = getFirebaseApiKey();

  if (!adminEmail || !apiKey) {
    return {
      errorResponse: NextResponse.json(
        {
          error:
            "Server admin auth is not configured. Set ADMIN_EMAIL and NEXT_PUBLIC_FIREBASE_API_KEY in .env.",
        },
        { status: 503 },
      ),
    };
  }

  const authHeader = req.headers.get("authorization") || "";
  const idToken = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : "";

  if (!idToken) {
    return {
      errorResponse: NextResponse.json(
        { error: "Missing Authorization Bearer token." },
        { status: 401 },
      ),
    };
  }

  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(
        apiKey,
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
        cache: "no-store",
      },
    );

    if (!res.ok) {
      return {
        errorResponse: NextResponse.json(
          { error: "Invalid or expired Firebase session token." },
          { status: 401 },
        ),
      };
    }

    const data = (await res.json()) as {
      users?: Array<{
        localId?: string;
        email?: string;
        emailVerified?: boolean;
      }>;
    };

    const user = data.users?.[0];
    const email = (user?.email || "").trim().toLowerCase();

    if (!user?.localId || !email) {
      return {
        errorResponse: NextResponse.json(
          { error: "Unable to resolve Google account from token." },
          { status: 401 },
        ),
      };
    }

    if (!user.emailVerified) {
      return {
        errorResponse: NextResponse.json(
          { error: "Google account email must be verified." },
          { status: 403 },
        ),
      };
    }

    if (email !== adminEmail) {
      return {
        errorResponse: NextResponse.json(
          {
            error: `Access denied for ${email}. Only the authorized admin Gmail is allowed.`,
          },
          { status: 403 },
        ),
      };
    }

    return {
      admin: {
        uid: user.localId,
        email,
        idToken,
      },
    };
  } catch (err) {
    console.error("Admin token verification failed:", err);
    return {
      errorResponse: NextResponse.json(
        { error: "Failed to verify admin token." },
        { status: 500 },
      ),
    };
  }
}

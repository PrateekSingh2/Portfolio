import { NextResponse } from "next/server";

const RTDB_BASE =
  process.env.FIREBASE_RTDB_URL?.replace(/\/+$/, "") ||
  process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL?.replace(/\/+$/, "") ||
  "";
const BASE_URL = RTDB_BASE ? `${RTDB_BASE}/Portfolio/Articles.json` : "";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!BASE_URL) {
    return NextResponse.json({ views: {} });
  }
  try {
    const res = await fetch(BASE_URL, {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) {
      return NextResponse.json({ views: {} });
    }

    const data = await res.json();
    const result: Record<string, number> = {};

    if (data && typeof data === "object") {
      for (const [slug, item] of Object.entries(data)) {
        if (
          item &&
          typeof item === "object" &&
          "views" in item &&
          typeof (item as { views: unknown }).views === "number"
        ) {
          result[slug] = (item as { views: number }).views;
        } else if (typeof item === "number") {
          result[slug] = item;
        }
      }
    }

    return NextResponse.json({ views: result });
  } catch (error) {
    console.error("Error fetching all article views:", error);
    return NextResponse.json({ views: {} });
  }
}

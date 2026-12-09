import { NextResponse } from "next/server";

const RTDB_BASE =
  process.env.FIREBASE_RTDB_URL?.replace(/\/+$/, "") ||
  process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL?.replace(/\/+$/, "") ||
  "";
const RTDB_URL = RTDB_BASE ? `${RTDB_BASE}/Portfolio/Visits.json` : "";

export async function GET() {
  if (!RTDB_URL) {
    return NextResponse.json({ visits: 0 });
  }
  try {
    const res = await fetch(RTDB_URL, {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) {
      return NextResponse.json({ visits: 0 });
    }

    const data = await res.json();
    const visits = typeof data === "number" ? data : 0;

    return NextResponse.json({ visits });
  } catch (error) {
    console.error("Error fetching RTDB visits:", error);
    return NextResponse.json({ visits: 0 });
  }
}

export async function POST() {
  if (!RTDB_URL) {
    return NextResponse.json({ visits: 0 });
  }
  try {
    // 1. Fetch current count
    const getRes = await fetch(RTDB_URL, {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });

    let currentVisits = 0;
    if (getRes.ok) {
      const data = await getRes.json();
      if (typeof data === "number") {
        currentVisits = data;
      }
    }

    const nextVisits = currentVisits + 1;

    // 2. Update count in RTDB
    const putRes = await fetch(RTDB_URL, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(nextVisits),
      signal: AbortSignal.timeout(5000),
    });

    if (!putRes.ok) {
      console.warn("RTDB write returned non-ok status:", putRes.status);
      return NextResponse.json({ visits: currentVisits });
    }

    const updated = await putRes.json();
    return NextResponse.json({
      visits: typeof updated === "number" ? updated : nextVisits,
    });
  } catch (error) {
    console.error("Error updating RTDB visits:", error);
    return NextResponse.json({ visits: 0 });
  }
}

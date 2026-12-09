import { NextResponse } from "next/server";
import { getBlogPostsMerged } from "@/lib/portfolioStore";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const posts = await getBlogPostsMerged({ noCache: true });
    return NextResponse.json({ posts });
  } catch (error) {
    console.error("Error fetching blog posts:", error);
    return NextResponse.json({ posts: [] }, { status: 500 });
  }
}

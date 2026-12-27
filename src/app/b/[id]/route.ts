import { NextResponse, type NextRequest } from "next/server";
import { getPostById } from "@/lib/store";
import { SITE_URL } from "@/lib/seo";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = await getPostById(id).catch(() => undefined);
  const destination = post && post.status !== "draft" ? `${SITE_URL}/tr/blog/${post.slug}` : `${SITE_URL}/tr/blog`;
  const response = NextResponse.redirect(destination, { status: 302 });
  response.headers.set("x-robots-tag", "noindex");
  return response;
}

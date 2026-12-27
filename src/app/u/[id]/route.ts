import { NextResponse, type NextRequest } from "next/server";
import { getProduct } from "@/lib/store";
import { SITE_URL } from "@/lib/seo";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getProduct(id).catch(() => undefined);
  const destination = product ? `${SITE_URL}/tr/urun/${product.slug}` : `${SITE_URL}/tr/urunlerimiz`;
  const response = NextResponse.redirect(destination, { status: 302 });
  response.headers.set("x-robots-tag", "noindex");
  return response;
}

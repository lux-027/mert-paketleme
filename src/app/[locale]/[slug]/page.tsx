import { notFound, redirect } from "next/navigation";
import { getPost, getProduct } from "@/lib/store";

export default async function LegacySlugPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const post = await getPost(slug).catch(() => undefined);
  if (post) redirect(`/${locale}/blog/${post.slug}`);
  const product = await getProduct(slug).catch(() => undefined);
  if (product) redirect(`/${locale}/urun/${product.slug}`);
  notFound();
}

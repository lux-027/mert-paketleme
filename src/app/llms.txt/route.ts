import { NextResponse } from "next/server";
import { getCategories, getProducts, getPosts } from "@/lib/store";
import { site } from "@/lib/i18n";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-dynamic";

const clean = (text: string) => text.replace(/\s+/g, " ").trim();

export async function GET() {
  const [categories, products, posts] = await Promise.all([getCategories(), getProducts(), getPosts()]);

  const lines: string[] = [
    `# ${site.name}`,
    "",
    `> ${site.name} — Gaziantep, Türkiye merkezli paketleme makinesi üreticisi. 17+ yıllık sektör tecrübesiyle 0,25 gramdan 50 kg'a kadar taneli, toz, sıvı ve granüllü ürünler için hassas gramajlı dolum, paketleme, etiket baskı ve taşıma makineleri üretir. 2 yıl garanti. İletişim: ${site.email} / ${site.phone}`,
    "",
    "Uzmanlık alanları: hassas gramajlama, toz ürün dolumu, sıvı dolum, bakliyat/taneli ürün paketleme, etiket baskı sistemleri, mikser ve karıştırma, konveyör taşıma hatları.",
    "",
    "## Sayfalar",
    "",
    `- [Ana sayfa](${SITE_URL}/tr): Şirket tanıtımı, ürün kategorileri ve iletişim`,
    `- [Ürünlerimiz](${SITE_URL}/tr/urunlerimiz): Tüm makine kategorileri`,
    `- [Blog](${SITE_URL}/tr/blog): Paketleme makineleri hakkında teknik yazılar ve rehberler`,
    `- [Hakkımızda](${SITE_URL}/tr/hakkimizda): Şirket geçmişi ve üretim yaklaşımı`,
    `- [İletişim](${SITE_URL}/tr/iletisim): Teklif ve fiyat bilgisi için iletişim kanalları`,
    "",
    "## Ürün Kategorileri",
    "",
    ...categories.map((c) => `- [${c.name}](${SITE_URL}/tr/urunlerimiz/${c.slug})`),
    "",
    "## Makineler",
    "",
    ...products.map((p) => `- [${p.name}](${SITE_URL}/tr/urun/${p.slug}): ${clean(p.description).slice(0, 160)}`),
  ];

  if (posts.length) {
    lines.push("", "## Blog Yazıları", "", ...posts.map((p) => `- [${p.title}](${SITE_URL}/tr/blog/${p.slug}): ${clean(p.excerpt).slice(0, 160)}`));
  }

  return new NextResponse(lines.join("\n"), {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" },
  });
}

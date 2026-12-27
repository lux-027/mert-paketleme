import { NextResponse } from "next/server";
import { auth } from "@/auth";

const LOCALES = ["tr", "en"];

const LEGACY: [RegExp, string][] = [
  [/^\/(index\.php|index\.html|home|anasayfa)\/?$/i, "/tr"],
  [/^\/(products?|urunler)\/?$/i, "/tr/urunlerimiz"],
  [/^\/(product|urun)\/([^/]+)\/?$/i, "/tr/urun/$2"],
  [/^\/(kategori|category|categories)\/([^/]+)\/?$/i, "/tr/urunlerimiz/$2"],
  [/^\/(about|about-us|kurumsal)\/?$/i, "/tr/hakkimizda"],
  [/^\/(contact|iletisim-en)\/?$/i, "/tr/iletisim"],
  [/^\/(mission|vision|misyon|vizyon|misyonumuz-vizyonumuz)\/?$/i, "/tr/misyon-vizyon"],
  [
    /^\/(endustri-4-0-ve-dijitallesme-gelecege-yolculuk|dunyada-ve-turkiyede-makinalar-teknolojinin-gucunun-gostergesi|vidali-paketleme-makinalari-guvenilir-ve-verimli-cozumler)\/?$/i,
    "/tr/blog",
  ],
];

export default auth((request) => {
  const { pathname, search } = request.nextUrl;
  if (pathname.startsWith("/admin")) return;
  if (/^\/(u|b)\//.test(pathname)) return;

  for (const [pattern, target] of LEGACY) {
    const match = pathname.match(pattern);
    if (match) {
      const url = new URL(target.replace(/\$(\d)/g, (_, index) => match[Number(index)] ?? ""), request.url);
      url.search = search;
      return NextResponse.redirect(url, { status: 301 });
    }
  }

  if (!LOCALES.some((locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`))) {
    const url = new URL(`/tr${pathname}`, request.url);
    url.search = search;
    return NextResponse.redirect(url, { status: 301 });
  }
});

export const config = {
  matcher: ["/((?!api|_next|.*\\..*).*)", "/index.php", "/index.html"],
};

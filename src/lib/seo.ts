import type { Metadata } from "next";
import { locales, site } from "@/lib/i18n";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://mertpaketleme.com").replace(/\/+$/, "");

export function localeUrl(locale: string, path = ""): string {
  return `${SITE_URL}/${locale}${path}`;
}

export function absoluteUrl(url?: string): string | undefined {
  if (!url) return undefined;
  return url.startsWith("http") ? url : `${SITE_URL}${url.startsWith("/") ? "" : "/"}${url}`;
}

export function metaDescription(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max).replace(/\s+\S*$/, "")}…`;
}

type SeoCopy = { title: string; description: string };

export const seoPages: Record<"home" | "products" | "about" | "mission" | "contact" | "blog", Record<"tr" | "en", SeoCopy>> = {
  home: {
    tr: {
      title: "Paketleme ve Dolum Makineleri",
      description:
        "Mert Paketleme Makinaları — 0,25 g–50 kg arası taneli, toz, sıvı ve granüllü ürünler için hassas gramajlı dolum, paketleme, etiket baskı ve taşıma makineleri. 17+ yıl deneyim, 2 yıl garanti.",
    },
    en: {
      title: "Packaging & Filling Machines",
      description:
        "Mert Packaging Machines — precision-weigh filling, packaging, labeling and conveying machines for granular, powder, liquid and granulated products from 0.25 g to 50 kg. 17+ years of experience, 2-year warranty.",
    },
  },
  products: {
    tr: {
      title: "Ürünlerimiz",
      description:
        "Manuel, yarı otomatik ve tam otomatik dolum, sıvı dolum, etiket baskı, mikser ve taşıma makineleri. Ürün kategorilerine göre inceleyin, teklif alın.",
    },
    en: {
      title: "Our Products",
      description:
        "Manual, semi-automatic and fully automatic filling, liquid filling, labeling, mixer and conveying machines. Browse by category and request a quote.",
    },
  },
  about: {
    tr: {
      title: "Hakkımızda",
      description:
        "Gaziantep Şehitkamil merkezli Mert Makina; 17+ yıllık tecrübesiyle ambalaj makineleri üretir. Kalite, güven ve inovasyon odaklıyız.",
    },
    en: {
      title: "About Us",
      description:
        "Mert Makina, based in Şehitkamil, Gaziantep, manufactures packaging machinery with 17+ years of experience. Quality, trust and innovation focused.",
    },
  },
  mission: {
    tr: {
      title: "Misyon & Vizyon",
      description:
        "Misyonumuz, vizyonumuz ve değerlerimiz. Paketleme ve dolum makinaları sektöründe %100 müşteri memnuniyeti odaklı üretim.",
    },
    en: {
      title: "Mission & Vision",
      description:
        "Our mission, vision and values. Manufacturing with a focus on 100% customer satisfaction in the packaging and filling machinery sector.",
    },
  },
  contact: {
    tr: {
      title: "İletişim",
      description:
        "Paketleme makinesi fiyatları ve teklif için bize ulaşın. Telefon, WhatsApp ve iletişim formu ile 7/24 bilgi alın.",
    },
    en: {
      title: "Contact",
      description:
        "Contact us for packaging machine prices and quotes. Reach us by phone, WhatsApp or the contact form.",
    },
  },
  blog: {
    tr: {
      title: "Blog",
      description:
        "Paketleme ve ambalaj makineleri hakkında güncel yazılar, sektörden haberler ve teknik rehberler.",
    },
    en: {
      title: "Blog",
      description:
        "Latest articles about packaging and packaging machinery, industry news and technical guides.",
    },
  },
};

export function seoCopy(key: keyof typeof seoPages, locale: string): SeoCopy {
  return seoPages[key][locale === "en" ? "en" : "tr"];
}

export function pageMetadata({
  locale,
  path = "",
  title,
  description,
  image,
  type = "website",
}: {
  locale: string;
  path?: string;
  title: Metadata["title"];
  description: string;
  image?: string;
  type?: "website" | "article";
}): Metadata {
  const canonical = localeUrl(locale, path);
  const languages = Object.fromEntries([
    ...locales.map((l) => [l, localeUrl(l, path)]),
    ["x-default", localeUrl("tr", path)],
  ]);
  const hasCustomImage = Boolean(image);
  const ogImage = absoluteUrl(image ?? "/og-default.png");
  const ogTitle = typeof title === "string" ? title : site.name;
  return {
    title,
    description,
    alternates: { canonical, languages },
    openGraph: {
      title: ogTitle,
      description,
      url: canonical,
      siteName: site.name,
      locale: locale === "en" ? "en_US" : "tr_TR",
      type,
      images: [{ url: ogImage!, alt: site.name }],
    },
    twitter: {
      card: hasCustomImage ? "summary_large_image" : "summary",
      title: ogTitle,
      description,
      images: [ogImage!],
    },
  };
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: site.name,
        url: SITE_URL,
        logo: `${SITE_URL}/logo.png`,
        email: site.email,
        telephone: site.phone,
        foundingDate: "2007",
        foundingLocation: { "@type": "Place", name: "Gaziantep, Türkiye" },
        knowsAbout: [
          "Paketleme makineleri",
          "Dolum makineleri",
          "Sıvı dolum sistemleri",
          "Etiket baskı makineleri",
          "Mikser ve karıştırma makineleri",
          "Konveyör ve taşıma sistemleri",
          "Hassas gramajlama",
        ],
      },
      {
        "@type": "LocalBusiness",
        "@id": `${SITE_URL}/#localbusiness`,
        name: site.name,
        image: `${SITE_URL}/logo.png`,
        url: SITE_URL,
        telephone: site.phone,
        email: site.email,
        priceRange: "₺₺₺",
        address: {
          "@type": "PostalAddress",
          streetAddress: "Sanayi Mah. 60042. Cad. No:23/A",
          addressLocality: "Şehitkamil",
          addressRegion: "Gaziantep",
          postalCode: "27110",
          addressCountry: "TR",
        },
        openingHours: "Mo-Sa 09:00-19:00",
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: site.name,
        url: SITE_URL,
        publisher: { "@id": `${SITE_URL}/#organization` },
        inLanguage: ["tr", "en"],
      },
    ],
  };
}

export function productJsonLd({
  name,
  description,
  image,
  images,
  categoryName,
  serial,
  url,
}: {
  name: string;
  description?: string;
  image?: string;
  images?: string[];
  categoryName?: string;
  serial?: string;
  url: string;
}) {
  const gallery = [...new Set([image, ...(images ?? [])].filter(Boolean).map((u) => absoluteUrl(u!)))];
  const properties = [
    serial ? { "@type": "PropertyValue", name: "Seri No", value: serial } : null,
    categoryName ? { "@type": "PropertyValue", name: "Kategori", value: categoryName } : null,
    { "@type": "PropertyValue", name: "Garanti", value: "2 yıl" },
  ].filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    ...(description ? { description: metaDescription(description, 300) } : {}),
    ...(gallery.length ? { image: gallery } : {}),
    ...(categoryName ? { category: categoryName } : {}),
    ...(serial ? { mpn: serial } : {}),
    brand: { "@type": "Brand", name: site.name },
    manufacturer: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: site.name },
    additionalProperty: properties,
    offers: {
      "@type": "Offer",
      url,
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      priceSpecification: { "@type": "PriceSpecification", description: "Fiyat için teklif isteyin" },
      seller: { "@id": `${SITE_URL}/#organization` },
    },
    url,
  };
}

export function faqJsonLd(items: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export function articleJsonLd({
  title,
  description,
  image,
  date,
  url,
}: {
  title: string;
  description?: string;
  image?: string;
  date: string;
  url: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    ...(description ? { description: metaDescription(description, 300) } : {}),
    ...(absoluteUrl(image) ? { image: absoluteUrl(image) } : {}),
    datePublished: date,
    author: { "@type": "Organization", name: site.name, url: SITE_URL },
    publisher: { "@type": "Organization", name: site.name, logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.png` } },
    mainEntityOfPage: url,
  };
}

export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

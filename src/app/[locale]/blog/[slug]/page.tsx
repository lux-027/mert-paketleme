import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDict, site } from "@/lib/i18n";
import { getPost, getPosts } from "@/lib/store";
import { absoluteUrl, articleJsonLd, localeUrl, metaDescription, pageMetadata, SITE_URL } from "@/lib/seo";
import Reveal from "@/components/Reveal";
import ShareMenu from "@/components/ShareMenu";
import ArticleBody from "@/components/ArticleBody";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  const title = locale === "en" && post.titleEn ? post.titleEn : post.title;
  const excerpt = locale === "en" && post.excerptEn ? post.excerptEn : post.excerpt;
  return pageMetadata({
    locale,
    path: `/blog/${post.slug}`,
    title,
    description: metaDescription(excerpt || post.content) || `${title} | ${site.name}`,
    image: post.image,
    type: "article",
  });
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const dict = getDict(locale);
  const post = await getPost(slug);
  if (!post) notFound();
  const title = locale === "en" && post.titleEn ? post.titleEn : post.title;
  const content = locale === "en" && post.contentEn ? post.contentEn : post.content;
  const others = (await getPosts()).filter((p) => p.slug !== slug).slice(0, 3);
  const excerpt = locale === "en" && post.excerptEn ? post.excerptEn : post.excerpt;
  const articleLd = articleJsonLd({
    title,
    description: excerpt,
    image: post.image,
    date: post.date,
    url: localeUrl(locale, `/blog/${post.slug}`),
  });

  return (
    <div className="pb-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }} />
      {/* Header */}
      <div className="bg-zinc-950 text-white py-14">
        <div className="max-w-3xl mx-auto px-4">
          <Link
            href={`/${locale}/blog`}
            className="inline-flex items-center gap-2 bg-white text-zinc-950 text-sm font-semibold px-5 py-2.5 rounded-full hover:bg-zinc-200 transition-colors"
          >
            ← {dict.blog.title}
          </Link>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight mt-5">{title}</h1>
          <div className="text-sm text-zinc-400 mt-4">{post.date}</div>
        </div>
      </div>

      {post.image && (
        <div className="max-w-3xl mx-auto px-4 -mt-8">
          <Reveal className="bg-zinc-50 border border-zinc-200 rounded-2xl aspect-[16/8] flex items-center justify-center p-8">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={post.image} alt={title} className="max-h-full object-contain" />
          </Reveal>
        </div>
      )}

      <div className="max-w-3xl mx-auto px-4 mt-10">
        <Reveal delay={100}>
          <ArticleBody content={content} image={post.image} imageAlt={title} />
        </Reveal>
        <Reveal delay={150} className="mt-8">
          <ShareMenu url={`${SITE_URL}/b/${post.id}`} title={title} subtitle={post.tag} image={absoluteUrl(post.image)} siteName={site.name} domain={SITE_URL.replace(/^https?:\/\//, "")} locale={locale} />
        </Reveal>
      </div>

      {/* Other posts */}
      <div className="max-w-7xl mx-auto px-4 mt-16 border-t border-zinc-200 pt-10">
        <h2 className="text-xl font-bold tracking-tight mb-6">{dict.home.blogTitle}</h2>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-5">
          {others.map((p, i) => (
            <Reveal key={p.id} delay={i * 80} className="h-full">
            <Link
              href={`/${locale}/blog/${p.slug}`}
              className="group border border-zinc-200 rounded-2xl overflow-hidden hover:shadow-lg transition-shadow flex flex-col"
            >
              {p.image && (
                <div className="aspect-[16/9] overflow-hidden bg-zinc-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.image} alt={locale === "en" && p.titleEn ? p.titleEn : p.title} loading="lazy" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none" />
                </div>
              )}
              <div className="p-4 sm:p-6 flex flex-col flex-1">
              <div className="text-xs text-zinc-400">{p.date}</div>
              <div className="text-sm font-semibold mt-2 line-clamp-2">
                {locale === "en" && p.titleEn ? p.titleEn : p.title}
              </div>
              <div className="text-xs sm:text-sm font-semibold mt-4 underline underline-offset-4">
                {dict.blog.readMore}
              </div>
              </div>
            </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  );
}

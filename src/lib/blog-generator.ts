import "server-only";
import fs from "fs";
import path from "path";
import { slugify } from "./store";
import { site } from "./i18n";
import type { Post } from "./types";

export const BLOG_TAGS = ["Rehber", "Sektör", "Teknik", "Haber", "Bakım"] as const;

const IMAGE_DIR = path.join(process.cwd(), "public", "blog");
const FALLBACK_IMAGES = [
  "/blog/vidali-paketleme-makinalari.webp",
  "/blog/paketleme-ve-ambalaj-makinalarinin-onemi.webp",
  "/blog/endustri-40-ve-dijitallesme.webp",
  "/blog/turkiyede-makina-sektorundeki-gelismeler.webp",
  "/blog/dunyada-ve-turkiyede-makinalar.webp",
  "/blog/yapay-zeka-ve-makinalar.webp",
];

export function blogImages(): string[] {
  try {
    const files = fs.readdirSync(IMAGE_DIR).filter((f) => f.endsWith(".webp")).map((f) => `/blog/${f}`);
    return files.length ? files : FALLBACK_IMAGES;
  } catch {
    return FALLBACK_IMAGES;
  }
}

const SYSTEM_PROMPT = `Sen ${site.name} için B2B kurumsal blog yazarıısın. Türkiye'de paketleme, dolum, etiket baskı, mikser ve taşıma makineleri üreten bir firmaya düzenli olarak yayınlanacak blog yazıları hazırlıyorsun.

Kurallar:
- Her yazı hem Türkçe hem İngilizce olacak; ikisi de akıcı, profesyonel ve birbirinin çevirisi niteliğinde olsun.
- Konu seçimi sektörle ilgili ve okunabilir olsun: makine rehberleri, seçim kriterleri, bakım ipuçları, sektör trendleri, fuar/haber tarzı içerikler. Uydurma istatistik, tarih veya firma haberi yazma.
- Teknik iddiaları genelleştir; kesin kapasite, fiyat, teslim süresi veya garanti süresi uydurma.
- Telefon, e-posta, adres veya iletişim çağrısı ekleme.
- İçerik düz metin olsun; markdown, başlık işareti (#), HTML kullanma. Paragrafları boş satırla ayır; önemli ara başlıkları kendi satırında kalın ifade etmeden yaz (örn. "Neden Doğru Makine Seçimi Önemlidir" gibi).
- Türkçe içerik 500-800 kelime, İngilizcesi aynı uzunlukta olsun.
- tag alanı yalnızca şu değerlerden biri olsun: ${BLOG_TAGS.join(", ")}
- image alanı yalnızca verilen görsel listesinden içeriğe en uygun olanın tam yolunu alsın.
- Çıktı YALNIZCA geçerli JSON olsun; başka hiçbir metin, açıklama veya kod bloğu yazma.`;

type GeneratedPost = {
  title: string;
  titleEn: string;
  excerpt: string;
  excerptEn: string;
  content: string;
  contentEn: string;
  tag: string;
  image: string;
};

function str(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export function parseGeneratedPost(raw: string, images: string[]): GeneratedPost | null {
  const cleaned = raw.replace(/```(?:json)?/g, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  let data: Record<string, unknown>;
  try {
    data = JSON.parse(cleaned.slice(start, end + 1));
  } catch {
    return null;
  }
  const title = str(data.title, 160);
  const content = str(data.content, 20000);
  if (!title || !content) return null;
  const tag = BLOG_TAGS.includes(str(data.tag, 40) as (typeof BLOG_TAGS)[number]) ? str(data.tag, 40) : "Rehber";
  const image = images.includes(str(data.image, 200)) ? str(data.image, 200) : images[0];
  return {
    title,
    titleEn: str(data.titleEn, 160) || title,
    excerpt: str(data.excerpt, 400),
    excerptEn: str(data.excerptEn, 400),
    content,
    contentEn: str(data.contentEn, 20000) || content,
    tag,
    image,
  };
}

export async function generateBlogPost({ feedback, avoidTitles = [] }: { feedback?: string; avoidTitles?: string[] }): Promise<GeneratedPost> {
  const key = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY tanımlı değil.");
  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const images = blogImages();
  const lines = [
    SYSTEM_PROMPT,
    "",
    `Kullanılabilir görseller: ${images.join(", ")}`,
    avoidTitles.length ? `Şu başlıklarla aynı veya çok benzer yazma: ${avoidTitles.slice(0, 15).join(" | ")}` : "",
    feedback ? `Önceki taslak için geri bildirim (mutlaka dikkate al): ${feedback.slice(0, 1000)}` : "",
    "",
    'Şimdi JSON üret: {"title","titleEn","excerpt","excerptEn","content","contentEn","tag","image"}',
  ].filter(Boolean);
  let lastError = "AI yanıtı okunamadı. Tekrar deneyin.";
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: lines.join("\n") }] }],
          generationConfig: { temperature: 0.8, maxOutputTokens: 16384, responseMimeType: "application/json" },
        }),
        signal: AbortSignal.timeout(50000),
      });
      if (!response.ok) {
        lastError = `AI servisi yanıt vermedi (${response.status}).`;
        if (response.status === 429 || response.status >= 500) continue;
        break;
      }
      const data = await response.json();
      const parts = data?.candidates?.[0]?.content?.parts ?? [];
      const text = parts.filter((part: { thought?: boolean }) => part.thought !== true).map((part: { text?: string }) => part.text || "").join("");
      const post = parseGeneratedPost(text, images);
      if (post) return post;
      lastError = "AI yanıtı okunamadı. Tekrar deneyin.";
    } catch (error) {
      lastError = error instanceof Error && error.name === "TimeoutError" ? "AI yanıtı zaman aşımına uğradı." : "AI servisine ulaşılamadı.";
      if (lastError.includes("zaman aşım")) break;
    }
    if (attempt === 0) await new Promise((resolve) => setTimeout(resolve, 2000));
  }
  throw new Error(lastError);
}

export function draftPostFromGenerated(post: GeneratedPost, existing: Post[], id?: string): Post {
  const baseSlug = slugify(post.titleEn || post.title) || "yazi";
  const slug = existing.some((p) => p.slug === baseSlug && p.id !== id) ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;
  return {
    id: id ?? "",
    slug,
    title: post.title,
    titleEn: post.titleEn,
    date: new Date().toISOString().slice(0, 10),
    excerpt: post.excerpt,
    excerptEn: post.excerptEn,
    content: post.content,
    contentEn: post.contentEn,
    image: post.image,
    tag: post.tag,
    status: "draft",
  };
}

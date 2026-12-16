import "server-only";
import fs from "fs";
import path from "path";
import { slugify } from "./store";
import { site } from "./i18n";
import { uploadGeneratedImage } from "./cloudinary";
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
- İçerik düz metin olsun; markdown, başlık işareti (#), HTML kullanma. Paragrafları boş satırla ayır; önemli ara başlıkları kendi satırında kalın ifade etmeden yaz (örn. "Neden Doğru Makine Seçimi Önemlidir" gibi). Yazıya canlılık katmak için uygun yerlerde 1-2 madde listesi kullan; her maddeyi kendi satırına "- " ile başlayarak yaz.
- Türkçe içerik 500-800 kelime, İngilizcesi aynı uzunlukta olsun.
- tag alanı yalnızca şu değerlerden biri olsun: ${BLOG_TAGS.join(", ")}
- imagePrompt alanı İngilizce olsun; görsel yazının ANA KONUSUNU birebir göstersin (yazı dijitalleşmeyi anlatıyorsa makine üzerindeki dokunmatik panel/ekran, dozajı anlatıyorsa tartım ünitesi gibi). Tarifin İLK 3-5 kelimesi sahnenin ana nesnesini net söylesin (örn. "powder dosing machine with weighing hopper"). Spesifik nesne/ortam/aksiyon içeren, modern ve teknolojik görünümlü bir kapak görseli tarifi yaz (15-30 kelime). Sahne temiz, parlak ve çağdaş bir tesiste geçsin; eski/kirli/sarı atölye havası olmasın. Genel "fabrika" veya "makine" klişelerinden kaçın; yazıya özgü somut detaylar kullan (örn. dolum hunisi, tartım hücresi, konveyör, etiket ruloları, toz kontrol sistemi). Metin, logo, filigran veya marka ismi olmasın.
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
  imagePrompt: string;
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
    imagePrompt: str(data.imagePrompt, 400),
  };
}

const IMAGE_WORDS = /görsel|resim|foto|image|kapak|picture|photo/i;

const COVER_STYLES = [
  "sleek futuristic 3D render, glossy surfaces, blue and white palette with orange safety accents, soft studio lighting",
  "minimalist high-tech product render, clean light background, subtle cyan glow accents",
  "bright airy industrial photography, golden daylight through windows, modern facility, warm natural tones",
  "cinematic wide shot of a smart factory floor, vivid machinery colors, LED accent lighting, pristine and spotless",
  "macro render of precision engineering, polished metal and glass, crisp details, teal and amber highlights",
  "modern isometric tech illustration, clean vector lines, vibrant blue-orange-green palette",
  "editorial magazine style photography, high contrast, professional lighting, rich saturated colors",
  "dark premium tech scene, deep charcoal background, glowing amber and blue edge lighting, high-end CGI look",
];

async function generateCoverImage(prompt: string, context: { title: string; titleEn?: string; tag?: string; excerpt?: string }): Promise<string | null> {
  const key = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!key) return null;
  const models = process.env.GEMINI_IMAGE_MODEL
    ? [process.env.GEMINI_IMAGE_MODEL]
    : ["gemini-2.5-flash-image", "gemini-2.0-flash-preview-image-generation"];
  const style = COVER_STYLES[Math.floor(Math.random() * COVER_STYLES.length)];
  const scene = [
    `MAIN SUBJECT — the image MUST clearly and accurately depict this scene: ${prompt}`,
    `Related article: "${context.title}"${context.titleEn ? ` / "${context.titleEn}"` : ""}${context.tag ? ` (category: ${context.tag})` : ""}`,
    `Visual style: ${style}`,
  ].join("\n");
  for (const model of models) {
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `Modern high-tech blog cover image, 16:9 composition, no text, no watermark, no logo, no readable words anywhere in the image. Clean, contemporary industrial aesthetic with vivid, realistic colors — avoid dull, washed-out, vintage or monochromatic looks.\n${scene}` }] }],
        }),
        signal: AbortSignal.timeout(90000),
      });
      if (!response.ok) {
        console.warn(`[blog-image] ${model} HTTP ${response.status}`);
        continue;
      }
      const data = await response.json();
      const part = (data?.candidates?.[0]?.content?.parts ?? []).find((item: { inlineData?: { data?: string } }) => item.inlineData?.data);
      if (!part?.inlineData?.data) {
        console.warn(`[blog-image] ${model} görsel döndürmedi`);
        continue;
      }
      const url = await uploadGeneratedImage(part.inlineData.data, part.inlineData.mimeType || "image/png");
      if (url) return url;
      console.warn(`[blog-image] ${model} Cloudinary yüklemesi başarısız`);
    } catch (error) {
      console.warn(`[blog-image] ${model} hata:`, error instanceof Error ? error.message : error);
    }
  }
  const fallback = await pollinationsCover(`${prompt}, ${style}, modern packaging machinery, clean high-tech factory, photorealistic, cool blue color grading`);
  if (fallback) return fallback;
  return null;
}

async function pollinationsCover(scene: string): Promise<string | null> {
  try {
    const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(scene.slice(0, 600))}?width=1600&height=900&nologo=true&model=flux&enhance=true&seed=${Math.floor(Math.random() * 1e9)}`;
    const response = await fetch(url, { signal: AbortSignal.timeout(90000) });
    if (!response.ok) {
      console.warn(`[blog-image] pollinations HTTP ${response.status}`);
      return null;
    }
    const mime = response.headers.get("content-type") || "image/jpeg";
    if (!mime.startsWith("image/")) return null;
    const buffer = Buffer.from(await response.arrayBuffer());
    const uploaded = await uploadGeneratedImage(buffer.toString("base64"), mime);
    return uploaded ?? url;
  } catch (error) {
    console.warn("[blog-image] pollinations hata:", error instanceof Error ? error.message : error);
    return null;
  }
}

export async function generateBlogPost({ feedback, avoidTitles = [], existing }: { feedback?: string; avoidTitles?: string[]; existing?: { title: string; titleEn?: string; excerpt?: string; excerptEn?: string; content?: string; contentEn?: string; tag?: string; image?: string } }): Promise<GeneratedPost> {
  const key = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY tanımlı değil.");
  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const images = blogImages();
  const lines = [
    SYSTEM_PROMPT,
    "",
    existing ? `MEVCUT YAZI (JSON): ${JSON.stringify(existing)}` : "",
    existing ? "GÖREV: Bu mevcut taslağı verilen geri bildirime göre güncelle. Geri bildirimde belirtilmeyen hiçbir alanı değiştirme; kullanıcının elle yaptığı düzenlemeleri aynen koru. Yalnızca istenen düzeltmeleri uygula ve tüm alanları eksiksiz JSON olarak döndür. Kullanıcı görsel/kapak değişikliği istediyse (örn. 'görseli değiştir', 'resim başka olsun') imagePrompt alanını da istenen yeni görsele göre güncelle." : "",
    `Kullanılabilir görseller: ${images.join(", ")}`,
    avoidTitles.length ? `Şu başlıklarla aynı veya çok benzer yazma: ${avoidTitles.slice(0, 15).join(" | ")}` : "",
    feedback ? `Önceki taslak için geri bildirim (mutlaka dikkate al): ${feedback.slice(0, 1000)}` : "",
    "",
    'Şimdi JSON üret: {"title","titleEn","excerpt","excerptEn","content","contentEn","tag","imagePrompt"}',
  ].filter(Boolean);
  let lastError = "AI yanıtı okunamadı. Tekrar deneyin.";
  for (let attempt = 0; attempt < 3; attempt++) {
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
      if (!post) {
        lastError = "AI yanıtı okunamadı. Tekrar deneyin.";
        continue;
      }
      if (existing?.image && feedback && !IMAGE_WORDS.test(feedback)) {
        post.image = existing.image;
        return post;
      }
      const coverPrompt = [post.imagePrompt || `${post.title} — ${post.titleEn || post.title}`, feedback && IMAGE_WORDS.test(feedback) ? feedback : ""].filter(Boolean).join(" — ");
      const cover = await generateCoverImage(coverPrompt, { title: post.title, titleEn: post.titleEn, tag: post.tag, excerpt: post.excerpt || post.excerptEn });
      if (cover) post.image = cover;
      else if (existing?.image) post.image = existing.image;
      else post.image = images[Math.floor(Math.random() * images.length)];
      return post;
    } catch (error) {
      lastError = error instanceof Error && error.name === "TimeoutError" ? "AI yanıtı zaman aşımına uğradı." : "AI servisine ulaşılamadı.";
      if (lastError.includes("zaman aşım")) break;
    }
    if (attempt < 2) await new Promise((resolve) => setTimeout(resolve, 2000 * (attempt + 1)));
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
    imagePrompt: post.imagePrompt,
    tag: post.tag,
    status: "draft",
  };
}

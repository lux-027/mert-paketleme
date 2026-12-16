import { NextResponse } from "next/server";
import { auth, ALLOWED_EMAILS } from "@/auth";
import { getAllPosts, savePost } from "@/lib/store";
import { draftPostFromGenerated, generateBlogPost } from "@/lib/blog-generator";

export const runtime = "nodejs";
export const maxDuration = 120;

function json(body: object, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const session = await auth();
  const email = session?.user?.email;
  if (!email || !ALLOWED_EMAILS.includes(email)) return json({ error: "Yönetici girişi gerekli." }, 403);
  if (request.headers.get("origin") !== new URL(request.url).origin) return json({ error: "Geçersiz istek kaynağı." }, 403);
  try {
    if (Number(request.headers.get("content-length") || 0) > 8000) return json({ error: "İstek çok büyük." }, 413);
    const raw = await request.text();
    if (raw.length > 8000) return json({ error: "İstek çok büyük." }, 413);
    const body = JSON.parse(raw);
    const postId = typeof body?.postId === "string" ? body.postId.trim().slice(0, 80) : "";
    const feedback = typeof body?.feedback === "string" ? body.feedback.trim().slice(0, 1000) : "";

    const posts = await getAllPosts();
    let target;
    if (postId) {
      target = posts.find((post) => post.id === postId);
      if (!target) return json({ error: "Yazı bulunamadı." }, 404);
      if (target.status !== "draft") return json({ error: "Yalnızca taslak yazılar yeniden üretilebilir. Yayınlanmış yazıyı düzenleyin." }, 400);
    }
    const avoidTitles = posts.filter((post) => post.id !== postId).map((post) => post.title);
    const existing = target ? { title: target.title, titleEn: target.titleEn, excerpt: target.excerpt, excerptEn: target.excerptEn, content: target.content, contentEn: target.contentEn, tag: target.tag, image: target.image } : undefined;
    const generated = await generateBlogPost({ feedback, avoidTitles, existing });
    const draft = draftPostFromGenerated(generated, posts, postId || undefined);
    if (!postId) {
      const fresh = await getAllPosts();
      const dupe = fresh.find((post) => post.status === "draft" && (post.title === draft.title || post.slug === draft.slug));
      if (dupe) return json({ success: "Taslak oluşturuldu.", id: dupe.id });
    }
    const saved = await savePost({ ...draft, titleEn: draft.titleEn, excerptEn: draft.excerptEn, contentEn: draft.contentEn });
    return json({ success: postId ? "Taslak yeniden üretildi." : "Yeni taslak oluşturuldu.", id: saved.id });
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Taslak üretilemedi. Tekrar deneyin." }, error instanceof SyntaxError ? 400 : 503);
  }
}

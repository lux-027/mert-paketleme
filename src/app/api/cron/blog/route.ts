import { NextResponse } from "next/server";
import { getAllPosts, savePost } from "@/lib/store";
import { draftPostFromGenerated, generateBlogPost } from "@/lib/blog-generator";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function json(body: object, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return json({ error: "Yetkisiz istek." }, 401);
  }
  try {
    const posts = await getAllPosts();
    if (posts.some((post) => post.status === "draft")) {
      return json({ skipped: "Onay bekleyen bir taslak zaten var." });
    }
    let lastError: unknown;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const generated = await generateBlogPost({ avoidTitles: posts.map((post) => post.title) });
        const draft = draftPostFromGenerated(generated, posts);
        const saved = await savePost(draft);
        return json({ success: "Günlük taslak oluşturuldu.", id: saved.id, title: saved.title });
      } catch (error) {
        lastError = error;
        if (attempt < 2) await new Promise((resolve) => setTimeout(resolve, 5000 * (attempt + 1)));
      }
    }
    throw lastError;
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Taslak üretilemedi." }, 503);
  }
}

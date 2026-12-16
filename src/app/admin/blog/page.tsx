import Link from "next/link";
import AdminEditor from "@/components/AdminEditor";
import AdminForm from "@/components/AdminForm";
import PhotoPicker from "@/components/PhotoPicker";
import { GenerateDraftButton, RegenerateDraft } from "@/components/BlogTools";
import { getAllPosts } from "@/lib/store";
import { BLOG_TAGS, blogImages } from "@/lib/blog-generator";
import { savePostAction, deletePostAction, setPostStatusAction } from "../actions";

const input =
  "mt-1.5 border border-zinc-200 bg-zinc-50 rounded-xl px-3 py-3 text-sm w-full focus:outline-none focus:ring-2 focus:ring-zinc-300 focus:border-zinc-500 transition-colors";

function PostCard({ post, draft, locale }: { post: { id: string; slug: string; title: string; date: string; excerpt?: string; image?: string; tag?: string; status?: string }; draft: boolean; locale: string }) {
  return (
    <article className={`flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-white shadow-sm ${draft ? "border-amber-300" : "border-zinc-200"}`}>
      <Link href={`/admin/blog?view=${encodeURIComponent(post.id)}`} scroll={false} className="group block">
        <div className="relative h-28 overflow-hidden bg-zinc-100 sm:aspect-[16/9] sm:h-auto">
          {post.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={post.image} alt={post.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transform-none" />
          ) : (
            <div className="flex h-full items-center justify-center text-zinc-300">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-10 w-10"><path d="M4 3h16v18H4ZM8 7h8M8 11h8M8 15h5" /></svg>
            </div>
          )}
          {draft ? (
            <span className="absolute left-3 top-3 rounded-full bg-amber-400 px-3 py-1 text-[10px] font-bold tracking-wide text-zinc-950">TASLAK</span>
          ) : (
            <span className="absolute left-3 top-3 rounded-full bg-emerald-500 px-3 py-1 text-[10px] font-bold tracking-wide text-white shadow-sm">YAYINDA</span>
          )}
          {post.tag && <span className="absolute bottom-3 left-3 rounded-full bg-zinc-950/85 px-2.5 py-1 text-[10px] font-semibold text-white">{post.tag}</span>}
        </div>
        <div className="p-3 sm:p-4">
          <div className="flex items-center gap-2 text-[11px] text-zinc-400"><span>{post.date}</span></div>
          <h3 className="mt-1 line-clamp-2 break-words text-xs font-semibold leading-4 text-zinc-950 min-h-8 sm:min-h-10 sm:text-sm sm:leading-5">{post.title}</h3>
          {post.excerpt && <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-zinc-500 sm:mt-2 sm:text-xs">{post.excerpt}</p>}
        </div>
      </Link>
      <div className="mt-auto space-y-2 border-t border-zinc-100 bg-zinc-50 p-3">
        {draft ? (
          <>
            <AdminForm action={setPostStatusAction}>
              <input type="hidden" name="id" value={post.id} />
              <input type="hidden" name="status" value="published" />
              <button className="w-full rounded-lg bg-green-600 px-3 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-green-500">Yayınla</button>
            </AdminForm>
            <div className="grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap sm:gap-2">
              <Link href={`/admin/blog?edit=${encodeURIComponent(post.id)}`} scroll={false} className="rounded-lg border border-zinc-200 bg-white px-2 py-2 text-center text-[10px] font-semibold text-zinc-700 hover:bg-zinc-100 sm:flex-1 sm:px-3 sm:py-2 sm:text-xs">Düzenle</Link>
              <RegenerateDraft postId={post.id} />
              <AdminForm action={deletePostAction} confirmMessage={`“${post.title}” yazısı silinsin mi? Bu işlem geri alınamaz.`} className="sm:contents">
                <input type="hidden" name="id" value={post.id} />
                <button className="w-full rounded-lg border border-red-200 bg-white px-2 py-2 text-[10px] font-semibold text-red-500 hover:bg-red-50 sm:w-auto sm:px-3 sm:py-2 sm:text-xs">Sil</button>
              </AdminForm>
            </div>
          </>
        ) : (
          <div className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap sm:gap-2">
            <Link href={`/admin/blog?edit=${encodeURIComponent(post.id)}`} scroll={false} className="rounded-lg border border-zinc-200 bg-white px-2 py-2 text-center text-[10px] font-semibold text-zinc-700 hover:bg-zinc-100 sm:flex-1 sm:px-3 sm:py-2 sm:text-xs">Düzenle</Link>
            <AdminForm action={setPostStatusAction} className="sm:contents">
              <input type="hidden" name="id" value={post.id} />
              <input type="hidden" name="status" value="draft" />
              <button className="w-full rounded-lg border border-zinc-200 bg-white px-2 py-2 text-[10px] font-semibold text-zinc-600 hover:bg-zinc-100 sm:w-auto sm:px-3 sm:py-2 sm:text-xs" title="Taslağa al">Taslak</button>
            </AdminForm>
            <a href={`/${locale}/blog/${post.slug}`} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center rounded-lg border border-zinc-200 bg-white px-2 py-2 text-zinc-600 hover:bg-zinc-100 sm:px-3 sm:py-2" title="Sitede gör" aria-label="Sitede gör"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5 sm:h-4 sm:w-4"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></svg></a>
            <AdminForm action={deletePostAction} confirmMessage={`“${post.title}” yazısı silinsin mi? Bu işlem geri alınamaz.`} className="sm:contents">
              <input type="hidden" name="id" value={post.id} />
              <button className="w-full rounded-lg border border-red-200 bg-white px-2 py-2 text-[10px] font-semibold text-red-500 hover:bg-red-50 sm:w-auto sm:px-3 sm:py-2 sm:text-xs">Sil</button>
            </AdminForm>
          </div>
        )}
      </div>
    </article>
  );
}

export default async function BlogAdmin({ searchParams }: { searchParams: Promise<{ edit?: string; new?: string; view?: string }> }) {
  const { edit, new: create, view } = await searchParams;
  const posts = await getAllPosts();
  const drafts = posts.filter((p) => p.status === "draft");
  const published = posts.filter((p) => p.status !== "draft");
  const editing = posts.find((p) => p.id === edit);
  const viewing = !editing && create !== "1" ? posts.find((p) => p.id === view) : undefined;
  const images = blogImages();
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3 sm:mb-8 sm:gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-[.25em] text-zinc-500">İçerik yönetimi</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">Blog</h1>
          <p className="mt-2 text-sm text-zinc-500">Yapay zeka her gün taslak üretir; onayladıklarınız sitede yayınlanır.</p>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <GenerateDraftButton />
          <Link href="/admin/blog?new=1" scroll={false} className="rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 sm:text-sm">+ Manuel yazı</Link>
        </div>
      </div>

      {(editing || create === "1") && (
        <AdminEditor editing title={editing ? "Yazıyı düzenle" : "Yeni yazı"} back="/admin/blog" formFooter wide>
          <AdminForm
            key={editing?.id ?? "new"}
            action={savePostAction}
            submitLabel={editing ? "Güncelle" : "Kaydet"}
            className="grid gap-4 bg-white p-3 sm:grid-cols-2 sm:p-6"
          >
            <input type="hidden" name="id" value={editing?.id ?? ""} />
            <input type="hidden" name="slug" value={editing?.slug ?? ""} />
            <div className="sm:col-span-2">
              <label className="text-xs text-zinc-500">Başlık (Türkçe)</label>
              <input name="title" required defaultValue={editing?.title ?? ""} className={input} />
            </div>
            <div>
              <label className="text-xs text-zinc-500">Başlık (İngilizce — opsiyonel)</label>
              <input name="titleEn" defaultValue={editing?.titleEn ?? ""} className={input} />
            </div>
            <div className="grid grid-cols-2 gap-3 sm:col-span-2">
              <div>
                <label className="text-xs text-zinc-500">Tarih</label>
                <input name="date" type="date" defaultValue={editing?.date ?? today} className={input} />
              </div>
              <div>
                <label className="text-xs text-zinc-500">Etiket</label>
                <select name="tag" defaultValue={editing?.tag ?? "Rehber"} className={input}>
                  {BLOG_TAGS.map((tag) => <option key={tag} value={tag}>{tag}</option>)}
                </select>
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs text-zinc-500">Özet (Türkçe)</label>
              <input name="excerpt" defaultValue={editing?.excerpt ?? ""} className={input} />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs text-zinc-500">Özet (İngilizce — opsiyonel)</label>
              <input name="excerptEn" defaultValue={editing?.excerptEn ?? ""} className={input} />
            </div>
            <div className="sm:col-span-2">
              <PhotoPicker existingImage={editing?.image ?? ""} />
              <label className="mt-3 block text-xs text-zinc-500">veya görsel bağlantısı</label>
              <input name="imageUrl" list="blog-images" defaultValue={editing?.image ?? ""} placeholder="https://… veya /blog/ornek.webp" className={input} />
              <datalist id="blog-images">
                {images.map((image) => <option key={image} value={image} />)}
              </datalist>
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs text-zinc-500">İçerik (Türkçe)</label>
              <textarea name="content" rows={12} defaultValue={editing?.content ?? ""} className={`${input} leading-relaxed`} />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs text-zinc-500">İçerik (İngilizce — opsiyonel)</label>
              <textarea name="contentEn" rows={12} defaultValue={editing?.contentEn ?? ""} className={`${input} leading-relaxed`} />
            </div>
            <label className="flex items-center gap-2 text-xs text-zinc-600 sm:col-span-2">
              <input type="checkbox" name="draft" defaultChecked={editing ? editing.status === "draft" : false} className="h-4 w-4 rounded border-zinc-300" />
              Taslak olarak kaydet (onaylanmadan sitede görünmez)
            </label>
          </AdminForm>
        </AdminEditor>
      )}

      {viewing && (
        <AdminEditor editing title="Yazı önizleme" back="/admin/blog" wide>
          <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
            {viewing.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={viewing.image} alt={viewing.title} className="aspect-[16/8] w-full object-cover" />
            )}
            <div className="p-4 sm:p-6">
              <div className="flex flex-wrap items-center gap-2">
                {viewing.status === "draft" ? (
                  <span className="rounded-full bg-amber-400 px-3 py-1 text-[10px] font-bold tracking-wide text-zinc-950">TASLAK</span>
                ) : (
                  <span className="rounded-full bg-emerald-500 px-3 py-1 text-[10px] font-bold tracking-wide text-white">YAYINDA</span>
                )}
                {viewing.tag && <span className="rounded-full bg-zinc-950 px-3 py-1 text-[10px] font-semibold text-white">{viewing.tag}</span>}
                <span className="text-xs text-zinc-400">{viewing.date}</span>
              </div>
              <h3 className="mt-3 break-words text-lg font-bold leading-snug text-zinc-950 sm:text-xl">{viewing.title}</h3>
              {viewing.titleEn && viewing.titleEn !== viewing.title && <p className="mt-1 text-sm text-zinc-500">{viewing.titleEn}</p>}
              {viewing.excerpt && <p className="mt-3 rounded-xl bg-zinc-50 p-3 text-sm italic leading-relaxed text-zinc-600">{viewing.excerpt}</p>}
              <div className="mt-4 whitespace-pre-line break-words text-sm leading-relaxed text-zinc-700">{viewing.content || "İçerik yok."}</div>
              {viewing.contentEn && (
                <details className="mt-5 border-t border-zinc-200 pt-4">
                  <summary className="cursor-pointer text-xs font-semibold text-zinc-500 hover:text-zinc-800">İngilizce içerik</summary>
                  <div className="mt-3 whitespace-pre-line break-words text-sm leading-relaxed text-zinc-600">{viewing.contentEn}</div>
                </details>
              )}
              <div className="mt-6 flex flex-wrap gap-2 border-t border-zinc-200 pt-4">
                <Link href={`/admin/blog?edit=${encodeURIComponent(viewing.id)}`} scroll={false} className="rounded-xl bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800">Düzenle</Link>
                {viewing.status !== "draft" && (
                  <a href={`/tr/blog/${viewing.slug}`} target="_blank" rel="noopener noreferrer" className="rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-100">Sitede gör ↗</a>
                )}
              </div>
            </div>
          </div>
        </AdminEditor>
      )}

      {drafts.length > 0 && (
        <section className="mb-10">
          <div className="mb-4 flex items-center gap-3 rounded-2xl border border-zinc-200 bg-white px-4 py-3 shadow-sm">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 via-blue-500 to-blue-600 text-white shadow-md shadow-blue-500/25"><svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5"><path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2Z" /></svg></span>
            <div>
              <h2 className="text-sm font-bold text-zinc-900">Onay bekleyen taslaklar ({drafts.length})</h2>
              <p className="text-xs text-zinc-500">İnceleyin, düzenleyin veya “Yayınla” ile siteye alın. Beğenmezseniz “Yeniden üret”e geri bildirim yazın.</p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {drafts.map((post) => <PostCard key={post.id} post={post} draft locale="tr" />)}
          </div>
        </section>
      )}

      <section>
        <div className="mb-4 flex items-end justify-between">
          <h2 className="text-lg font-semibold">Yayınlanan yazılar ({published.length})</h2>
          <Link href="/tr/blog" target="_blank" rel="noopener noreferrer" className="text-xs text-zinc-500 hover:text-black">Blogu sitede gör ↗</Link>
        </div>
        {published.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-10 text-center">
            <p className="text-sm text-zinc-500">Henüz yayınlanan yazı yok. AI taslağını onaylayın veya manuel yazı ekleyin.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
            {published.map((post) => <PostCard key={post.id} post={post} draft={false} locale="tr" />)}
          </div>
        )}
      </section>
    </div>
  );
}

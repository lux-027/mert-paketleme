"use client";

import { useEffect, useRef, useState } from "react";

const LABELS = {
  tr: {
    share: "Paylaş", copy: "Linki kopyala", copied: "Kopyalandı!", close: "Kapat",
    instagram: "Instagram",
    msgHint: "Bağlantı kopyalandı — Instagram'da story'ne ekleyebilir veya sohbete yapıştırabilirsin.",
    igHint: "Link panoya kopyalandı — story'de link sticker'a yapıştır.",
    shared: "Paylaşım penceresi açıldı.",
  },
  en: {
    share: "Share", copy: "Copy link", copied: "Copied!", close: "Close",
    instagram: "Instagram",
    msgHint: "Link copied — you can add it to your Instagram story or paste it into a chat.",
    igHint: "Link copied — paste it into the story's link sticker.",
    shared: "Share sheet opened.",
  },
} as const;

const icons = {
  share: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" /></svg>,
  whatsapp: <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.4 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4-4.9-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.4l.9 2.1c.1.2.1.4 0 .6l-.4.6-.5.5c-.2.2-.3.4-.1.7.2.3.9 1.5 2 2.4 1.4 1.2 2.5 1.6 2.9 1.7.3.2.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4.1.2.1.7-.1 1.3Z" /></svg>,
  facebook: <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5"><path d="M13.5 22v-8h2.7l.4-3.2h-3.1V8.7c0-.9.3-1.6 1.6-1.6h1.7V4.2c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.4H7.7V14h2.7v8h3.1Z" /></svg>,
  x: <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5"><path d="M17.8 3h3.1l-6.8 7.8L22 21h-6.3l-4.9-6.4L5.2 21H2.1l7.3-8.3L2 3h6.5l4.4 5.9L17.8 3Zm-1.1 16.1h1.7L7.6 4.8H5.8l11 14.3Z" /></svg>,
  copy: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" /></svg>,
  instagram: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" /></svg>,
};

export default function ShareMenu({ url, title, siteName, locale = "tr", dark = false, image }: { url: string; title: string; subtitle?: string; image?: string; siteName: string; domain: string; locale?: string; dark?: boolean }) {
  const t = LABELS[locale === "en" ? "en" : "tr"];
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [note, setNote] = useState("");
  const imageFile = useRef<File | null>(null);
  const shareText = title.toLocaleLowerCase().includes(siteName.toLocaleLowerCase()) ? title : `${title} — ${siteName}`;
  const encoded = encodeURIComponent(url);

  const shareImageFile = async (): Promise<File | null> => {
    if (!image) return null;
    try {
      const response = await fetch(image, { cache: "no-store" });
      if (!response.ok) return null;
      const blob = await response.blob();
      if (!blob.type.startsWith("image/")) return null;
      const ext = blob.type.split("/")[1]?.split("+")[0] || "jpg";
      return new File([blob], `paylasim.${ext}`, { type: blob.type });
    } catch {
      return null;
    }
  };

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
    if (open) {
      shareImageFile().then((file) => { imageFile.current = file; });
    } else {
      imageFile.current = null;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
  };

  const copy = async () => {
    await copyText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const tryShare = async (data: ShareData): Promise<boolean> => {
    if (typeof navigator.share !== "function") return false;
    if (typeof navigator.canShare === "function" && !navigator.canShare(data)) return false;
    try {
      await navigator.share(data);
      setNote(t.shared);
      return true;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return true;
      return false;
    }
  };

  const nativeShare = async () => {
    const file = imageFile.current ?? (await shareImageFile());
    const body = `${shareText}\n${url}`;
    if (file) {
      const withImage: ShareData = { files: [file], title: shareText, text: body, url };
      if (await tryShare(withImage)) return;
    }
    const plain: ShareData = { title: shareText, text: body, url };
    if (await tryShare(plain)) return;
    await copy();
  };

  const instagramShare = async () => {
    const body = `${shareText}\n${url}`;
    await copyText(url);
    const file = imageFile.current ?? (await shareImageFile());
    if (file) {
      const withImage: ShareData = { files: [file], title: shareText, text: body };
      if (await tryShare(withImage)) {
        setNote(t.igHint);
        return;
      }
    }
    const data: ShareData = { title: shareText, text: body, url };
    if (await tryShare(data)) {
      setNote(t.igHint);
      return;
    }
    setNote(t.msgHint);
  };

  const item = "group flex items-center gap-3 rounded-2xl border border-zinc-200/80 bg-white px-4 py-3 text-sm font-semibold text-zinc-800 transition-all hover:border-zinc-300 hover:bg-zinc-50 hover:shadow-sm";
  const chip = (extra: string) => `flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105 ${extra}`;
  const brand = {
    whatsapp: "bg-[#25D366]/15 text-[#128C7E]",
    facebook: "bg-[#1877F2]/12 text-[#1877F2]",
    x: "bg-zinc-950 text-white",
    share: "bg-zinc-100 text-zinc-700",
    copy: "bg-zinc-100 text-zinc-700",
    instagram: "bg-gradient-to-br from-fuchsia-500 via-rose-500 to-amber-400 text-white shadow-sm shadow-rose-500/30",
  };

  return (
    <>
      <button
        type="button"
        onClick={() => { setNote(""); setOpen(true); }}
        className={dark
          ? "inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur transition-colors hover:bg-white/20 sm:text-sm"
          : "inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-white px-4 py-2.5 text-xs font-semibold text-zinc-800 transition-colors hover:bg-zinc-100 sm:text-sm"}
      >
        {icons.share}
        {t.share}
      </button>
      <dialog
        ref={dialog}
        aria-label={t.share}
        onCancel={() => setOpen(false)}
        onClick={(event) => { if (event.target === event.currentTarget) setOpen(false); }}
        className="m-auto w-[calc(100%-2rem)] max-w-sm overflow-hidden rounded-3xl border border-zinc-200 bg-white p-0 shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm"
      >
        <div className="bg-zinc-950 px-5 pb-4 pt-5 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/20 backdrop-blur">{icons.share}</span>
              <div>
                <h2 className="text-sm font-bold">{t.share}</h2>
                <p className="truncate text-[11px] text-zinc-400">{title}</p>
              </div>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label={t.close} className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-4 w-4"><path d="m6 6 12 12M6 18 18 6" /></svg>
            </button>
          </div>
        </div>
        <div className="grid gap-2 p-4">
          <button type="button" onClick={instagramShare} className={item}>
            <span className={chip(brand.instagram)}>{icons.instagram}</span>
            Instagram
          </button>
          <a href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${url}`)}`} target="_blank" rel="noopener noreferrer" className={item} onClick={() => setOpen(false)}>
            <span className={chip(brand.whatsapp)}>{icons.whatsapp}</span> WhatsApp
          </a>
          <a href={`https://www.facebook.com/sharer/sharer.php?u=${encoded}`} target="_blank" rel="noopener noreferrer" className={item} onClick={() => setOpen(false)}>
            <span className={chip(brand.facebook)}>{icons.facebook}</span> Facebook
          </a>
          <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encoded}`} target="_blank" rel="noopener noreferrer" className={item} onClick={() => setOpen(false)}>
            <span className={chip(brand.x)}>{icons.x}</span> X
          </a>
          <button type="button" onClick={nativeShare} className={item}>
            <span className={chip(brand.share)}>{icons.share}</span> {locale === "en" ? "More apps…" : "Diğer uygulamalar…"}
          </button>
          <button type="button" onClick={copy} className={item}>
            <span className={chip(brand.copy)}>{icons.copy}</span> {copied ? t.copied : t.copy}
          </button>
        </div>
        {note && <p role="status" className="mx-4 mb-4 mt-3 rounded-lg bg-zinc-50 px-3 py-2 text-[11px] leading-relaxed text-zinc-600">{note}</p>}
      </dialog>
    </>
  );
}

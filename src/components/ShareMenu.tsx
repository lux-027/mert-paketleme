"use client";

import { useEffect, useRef, useState } from "react";

const LABELS = {
  tr: {
    share: "Paylaş", copied: "Link kopyalandı!", shared: "Paylaşım penceresi açıldı.", close: "Kapat",
    copy: "Linki kopyala", send: "Gönder",
    igHint: "Link panoya kopyalandı — story'de link sticker'a yapıştır.",
    pickApp: "Açılan menüden uygulamayı seç.",
  },
  en: {
    share: "Share", copied: "Link copied!", shared: "Share sheet opened.", close: "Close",
    copy: "Copy link", send: "Send",
    igHint: "Link copied — paste it into the story's link sticker.",
    pickApp: "Pick the app from the menu.",
  },
} as const;

const icons = {
  share: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" /></svg>,
  copy: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" /></svg>,
};

type Target = "copy" | "send";

export default function ShareMenu({ url, title, siteName, locale = "tr", dark = false, image, domain }: { url: string; title: string; subtitle?: string; image?: string; siteName: string; domain: string; locale?: string; dark?: boolean }) {
  const t = LABELS[locale === "en" ? "en" : "tr"];
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const imageFile = useRef<File | null>(null);
  const shareText = title.toLocaleLowerCase().includes(siteName.toLocaleLowerCase()) ? title : `${title} — ${siteName}`;
  const body = `${shareText}\n${url}`;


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

  const tryShare = async (data: ShareData): Promise<boolean> => {
    if (typeof navigator.share !== "function") return false;
    if (typeof navigator.canShare === "function" && !navigator.canShare(data)) return false;
    try {
      await navigator.share(data);
      return true;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return true;
      return false;
    }
  };

  const shareWithImage = async (): Promise<boolean> => {
    const file = imageFile.current ?? (await shareImageFile());
    if (file) {
      if (await tryShare({ files: [file], title: shareText, text: body })) return true;
    }
    return tryShare({ title: shareText, text: body, url });
  };

  const handle = async (target: Target) => {
    if (target === "copy") {
      await copyText(url);
      setNote(t.copied);
      return;
    }
    await copyText(url);
    if (await shareWithImage()) setNote(t.igHint);
    else setNote(t.copied);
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
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/15">{icons.share}</span>
              <div className="min-w-0">
                <h2 className="text-sm font-bold">{t.share}</h2>
                <p className="truncate text-[11px] text-zinc-400">{title}</p>
              </div>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label={t.close} className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-4 w-4"><path d="m6 6 12 12M6 18 18 6" /></svg>
            </button>
          </div>
        </div>

        {/* Önizleme kartı */}
        <div className="p-4 pb-2">
          <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50">
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={image} alt={title} className="h-40 w-full object-cover" />
            ) : (
              <div className="flex h-24 items-center justify-center bg-zinc-950">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/m-mark.png" alt="" className="h-12 w-12 object-contain opacity-80 invert" />
              </div>
            )}
            <div className="px-4 py-3">
              <div className="truncate text-sm font-bold text-zinc-900">{title}</div>
              <div className="truncate text-[11px] text-zinc-400">{siteName} · {domain}</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 px-4 pb-4 pt-2">
          <button type="button" onClick={() => handle("copy")} className="flex items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-3 py-3 text-xs font-semibold text-zinc-800 transition-colors hover:bg-zinc-100">
            {icons.copy}
            {t.copy}
          </button>
          <button type="button" onClick={() => handle("send")} className="flex items-center justify-center gap-2 rounded-xl bg-zinc-950 px-3 py-3 text-xs font-semibold text-white transition-colors hover:bg-zinc-800">
            {icons.share}
            {t.send}
          </button>
        </div>
        {note && <p role="status" className="mx-4 mb-4 rounded-lg bg-zinc-50 px-3 py-2 text-[11px] leading-relaxed text-zinc-600">{note}</p>}
      </dialog>
    </>
  );
}

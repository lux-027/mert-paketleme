"use client";

import { useEffect, useRef, useState } from "react";

const LABELS = {
  tr: {
    share: "Paylaş", copied: "Link kopyalandı!", shared: "Paylaşım penceresi açıldı.", close: "Kapat",
    copy: "Kopyala", whatsapp: "WhatsApp", igStory: "IG Story", igMsg: "IG Mesaj",
    waStatus: "WA Durum", sms: "SMS", facebook: "Facebook", fbStory: "FB Story",
    tiktok: "TikTok", x: "X", threads: "Threads",
    igHint: "Link panoya kopyalandı — story'de link sticker'a yapıştır.",
    pickApp: "Açılan menüden uygulamayı seç.",
  },
  en: {
    share: "Share", copied: "Link copied!", shared: "Share sheet opened.", close: "Close",
    copy: "Copy", whatsapp: "WhatsApp", igStory: "IG Story", igMsg: "IG Message",
    waStatus: "WA Status", sms: "SMS", facebook: "Facebook", fbStory: "FB Story",
    tiktok: "TikTok", x: "X", threads: "Threads",
    igHint: "Link copied — paste it into the story's link sticker.",
    pickApp: "Pick the app from the menu.",
  },
} as const;

const icons = {
  share: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" /></svg>,
  whatsapp: <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.4 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4-4.9-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.4l.9 2.1c.1.2.1.4 0 .6l-.4.6-.5.5c-.2.2-.3.4-.1.7.2.3.9 1.5 2 2.4 1.4 1.2 2.5 1.6 2.9 1.7.3.2.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4.1.2.1.7-.1 1.3Z" /></svg>,
  instagram: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" /></svg>,
  facebook: <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5"><path d="M13.5 22v-8h2.7l.4-3.2h-3.1V8.7c0-.9.3-1.6 1.6-1.6h1.7V4.2c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.4H7.7V14h2.7v8h3.1Z" /></svg>,
  x: <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5"><path d="M17.8 3h3.1l-6.8 7.8L22 21h-6.3l-4.9-6.4L5.2 21H2.1l7.3-8.3L2 3h6.5l4.4 5.9L17.8 3Zm-1.1 16.1h1.7L7.6 4.8H5.8l11 14.3Z" /></svg>,
  copy: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" /></svg>,
  sms: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z" /></svg>,
  tiktok: <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5"><path d="M16.6 3c.4 2.3 1.9 3.7 4.4 3.9v3.1a7.4 7.4 0 0 1-4.4-1.4v6.5a6.4 6.4 0 1 1-6.4-6.4c.3 0 .7 0 1 .1v3.3a3.2 3.2 0 1 0 2.3 3.1V3h3.1Z" /></svg>,
  threads: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><circle cx="12" cy="12" r="9" /><path d="M15.5 12.5c0-2-1.5-3.5-3.5-3.5-1.7 0-3 .9-3.4 2.2m6.9 3.3c-.6 1.6-2 2.5-3.5 2.5-2.2 0-4-1.8-4-4 0-1 .4-1.9 1-2.6m6.4 1.1c.5.5.8 1.1.9 1.9" /></svg>,
};

type Target = "copy" | "whatsapp" | "igStory" | "igMsg" | "waStatus" | "sms" | "facebook" | "fbStory" | "tiktok" | "x" | "threads";

export default function ShareMenu({ url, title, siteName, locale = "tr", dark = false, image, domain }: { url: string; title: string; subtitle?: string; image?: string; siteName: string; domain: string; locale?: string; dark?: boolean }) {
  const t = LABELS[locale === "en" ? "en" : "tr"];
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const imageFile = useRef<File | null>(null);
  const shareText = title.toLocaleLowerCase().includes(siteName.toLocaleLowerCase()) ? title : `${title} — ${siteName}`;
  const body = `${shareText}\n${url}`;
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
    switch (target) {
      case "copy":
        await copyText(url);
        setNote(t.copied);
        return;
      case "whatsapp":
        window.open(`https://wa.me/?text=${encodeURIComponent(body)}`, "_blank", "noopener,noreferrer");
        return;
      case "sms":
        window.location.href = `sms:?&body=${encodeURIComponent(body)}`;
        return;
      case "facebook":
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encoded}`, "_blank", "noopener,noreferrer");
        return;
      case "x":
        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encoded}`, "_blank", "noopener,noreferrer");
        return;
      case "threads":
        window.open(`https://www.threads.net/intent/post?text=${encodeURIComponent(body)}`, "_blank", "noopener,noreferrer");
        return;
      case "igMsg":
        await copyText(body);
        window.open("https://www.instagram.com/", "_blank", "noopener,noreferrer");
        setNote(t.igHint);
        return;
      case "igStory":
        await copyText(url);
        if (await shareWithImage()) setNote(t.igHint);
        else setNote(t.pickApp);
        return;
      case "waStatus":
      case "fbStory":
      case "tiktok":
        if (await shareWithImage()) setNote(t.pickApp);
        else setNote(t.copied);
        return;
    }
  };

  const item = "flex w-14 shrink-0 flex-col items-center gap-1.5";
  const chip = "flex h-12 w-12 items-center justify-center rounded-2xl transition-transform active:scale-95";
  const label = "w-full truncate text-center text-[10px] font-semibold text-zinc-500";
  const brand = {
    whatsapp: "bg-[#25D366]/15 text-[#128C7E]",
    facebook: "bg-[#1877F2]/12 text-[#1877F2]",
    x: "bg-zinc-950 text-white",
    instagram: "bg-gradient-to-br from-fuchsia-500 via-rose-500 to-amber-400 text-white",
    copy: "bg-zinc-100 text-zinc-700",
    sms: "bg-emerald-100 text-emerald-700",
    tiktok: "bg-zinc-950 text-white",
    threads: "bg-zinc-800 text-white",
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

        {/* Yatay kaydırmalı uygulama satırı */}
        <div className="overflow-x-auto px-4 pb-4 pt-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="flex w-max gap-3">
            <button type="button" onClick={() => handle("copy")} className={item}>
              <span className={chip + " " + brand.copy}>{icons.copy}</span>
              <span className={label}>{t.copy}</span>
            </button>
            <button type="button" onClick={() => handle("whatsapp")} className={item}>
              <span className={chip + " " + brand.whatsapp}>{icons.whatsapp}</span>
              <span className={label}>{t.whatsapp}</span>
            </button>
            <button type="button" onClick={() => handle("igStory")} className={item}>
              <span className={chip + " " + brand.instagram}>{icons.instagram}</span>
              <span className={label}>{t.igStory}</span>
            </button>
            <button type="button" onClick={() => handle("igMsg")} className={item}>
              <span className={chip + " " + brand.instagram}>{icons.instagram}</span>
              <span className={label}>{t.igMsg}</span>
            </button>
            <button type="button" onClick={() => handle("waStatus")} className={item}>
              <span className={chip + " " + brand.whatsapp}>{icons.whatsapp}</span>
              <span className={label}>{t.waStatus}</span>
            </button>
            <button type="button" onClick={() => handle("sms")} className={item}>
              <span className={chip + " " + brand.sms}>{icons.sms}</span>
              <span className={label}>{t.sms}</span>
            </button>
            <button type="button" onClick={() => handle("facebook")} className={item}>
              <span className={chip + " " + brand.facebook}>{icons.facebook}</span>
              <span className={label}>{t.facebook}</span>
            </button>
            <button type="button" onClick={() => handle("fbStory")} className={item}>
              <span className={chip + " " + brand.facebook}>{icons.facebook}</span>
              <span className={label}>{t.fbStory}</span>
            </button>
            <button type="button" onClick={() => handle("tiktok")} className={item}>
              <span className={chip + " " + brand.tiktok}>{icons.tiktok}</span>
              <span className={label}>{t.tiktok}</span>
            </button>
            <button type="button" onClick={() => handle("x")} className={item}>
              <span className={chip + " " + brand.x}>{icons.x}</span>
              <span className={label}>{t.x}</span>
            </button>
            <button type="button" onClick={() => handle("threads")} className={item}>
              <span className={chip + " " + brand.threads}>{icons.threads}</span>
              <span className={label}>{t.threads}</span>
            </button>
          </div>
        </div>
        {note && <p role="status" className="mx-4 mb-4 rounded-lg bg-zinc-50 px-3 py-2 text-[11px] leading-relaxed text-zinc-600">{note}</p>}
      </dialog>
    </>
  );
}

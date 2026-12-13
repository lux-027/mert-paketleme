"use client";

import { useEffect, useRef, useState } from "react";

const LABELS = {
  tr: { share: "Paylaş", copied: "Link kopyalandı!", shared: "Paylaşım penceresi açıldı." },
  en: { share: "Share", copied: "Link copied!", shared: "Share sheet opened." },
} as const;

export default function ShareMenu({ url, title, siteName, locale = "tr", dark = false, image }: { url: string; title: string; subtitle?: string; image?: string; siteName: string; domain: string; locale?: string; dark?: boolean }) {
  const t = LABELS[locale === "en" ? "en" : "tr"];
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
    shareImageFile().then((file) => { imageFile.current = file; });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [image]);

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

  const share = async () => {
    await copyText(url);
    const file = imageFile.current ?? (await shareImageFile());
    if (file) {
      const withImage: ShareData = { files: [file], title: shareText, text: body };
      if (await tryShare(withImage)) {
        setNote(t.shared);
        return;
      }
    }
    const plain: ShareData = { title: shareText, text: body, url };
    if (await tryShare(plain)) {
      setNote(t.shared);
      return;
    }
    setNote(t.copied);
  };

  return (
    <span className="inline-flex flex-col items-start gap-1.5">
      <button
        type="button"
        onClick={share}
        className={dark
          ? "inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur transition-colors hover:bg-white/20 sm:text-sm"
          : "inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-white px-4 py-2.5 text-xs font-semibold text-zinc-800 transition-colors hover:bg-zinc-100 sm:text-sm"}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" /></svg>
        {t.share}
      </button>
      {note && <span role="status" className="text-[11px] text-zinc-400">{note}</span>}
    </span>
  );
}

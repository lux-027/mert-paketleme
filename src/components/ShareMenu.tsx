"use client";

import { useEffect, useRef, useState } from "react";

const LABELS = {
  tr: {
    share: "Paylaş", copy: "Linki kopyala", copied: "Kopyalandı!", close: "Kapat",
    instagram: "Instagram", igStory: "Story olarak paylaş", igMessage: "Mesaj olarak gönder",
    preparing: "Görsel hazırlanıyor…", storyHint: "1080×1920 görsel inecek; Instagram story'ne ekleyebilirsin.",
    msgHint: "Başlık ve bağlantı kopyalandı — Instagram'da sohbete yapıştır.",
  },
  en: {
    share: "Share", copy: "Copy link", copied: "Copied!", close: "Close",
    instagram: "Instagram", igStory: "Share as story", igMessage: "Send as message",
    preparing: "Preparing image…", storyHint: "A 1080×1920 image will download; you can add it to your Instagram story.",
    msgHint: "Title and link copied — paste it into an Instagram chat.",
  },
} as const;

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    const timer = setTimeout(() => resolve(null), 15000);
    img.onload = () => { clearTimeout(timer); resolve(img); };
    img.onerror = () => { clearTimeout(timer); resolve(null); };
    img.src = src;
  });
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

async function storyImage({ title, subtitle, image, siteName, domain }: { title: string; subtitle?: string; image?: string; siteName: string; domain: string }): Promise<Blob | null> {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#18181b");
  bg.addColorStop(1, "#09090b");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W / 2, H * 0.42, 60, W / 2, H * 0.42, 620);
  glow.addColorStop(0, "rgba(255,255,255,0.08)");
  glow.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  ctx.textAlign = "center";
  ctx.fillStyle = "#fafafa";
  ctx.font = "700 44px Arial, sans-serif";
  const brand = siteName.toLocaleUpperCase("tr-TR");
  ctx.fillText(brand.split("").join(" "), W / 2, 150);
  ctx.fillStyle = "#a1a1aa";
  ctx.font = "500 30px Arial, sans-serif";
  ctx.fillText(domain, W / 2, 196);

  const photo = image ? await loadImage(image) : null;
  const cardX = 90;
  const cardY = 300;
  const cardW = W - 180;
  const cardH = photo ? 1040 : 560;
  ctx.save();
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") ctx.roundRect(cardX, cardY, cardW, cardH, 36); else ctx.rect(cardX, cardY, cardW, cardH);
  ctx.clip();
  if (photo) {
    const scale = Math.min(cardW / photo.width, cardH / photo.height);
    const dw = photo.width * scale;
    const dh = photo.height * scale;
    ctx.fillStyle = "#f4f4f5";
    ctx.fillRect(cardX, cardY, cardW, cardH);
    ctx.drawImage(photo, cardX + (cardW - dw) / 2, cardY + (cardH - dh) / 2, dw, dh);
  } else {
    ctx.fillStyle = "#27272a";
    ctx.fillRect(cardX, cardY, cardW, cardH);
  }
  ctx.restore();
  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") ctx.roundRect(cardX, cardY, cardW, cardH, 36); else ctx.rect(cardX, cardY, cardW, cardH);
  ctx.stroke();

  const textTop = photo ? cardY + cardH + 90 : cardY + cardH + 70;
  ctx.fillStyle = "#fafafa";
  ctx.font = "800 62px Arial, sans-serif";
  const titleLines = wrapText(ctx, title, W - 160).slice(0, 3);
  titleLines.forEach((line, index) => ctx.fillText(line, W / 2, textTop + index * 76));

  if (subtitle) {
    ctx.fillStyle = "#d4d4d8";
    ctx.font = "500 36px Arial, sans-serif";
    wrapText(ctx, subtitle, W - 200).slice(0, 2).forEach((line, index) => ctx.fillText(line, W / 2, textTop + titleLines.length * 76 + 30 + index * 48));
  }

  ctx.fillStyle = "#71717a";
  ctx.font = "600 30px Arial, sans-serif";
  ctx.fillText(domain, W / 2, H - 120);

  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), "image/png"));
}

const icons = {
  share: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" /></svg>,
  whatsapp: <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.4 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4-4.9-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.4l.9 2.1c.1.2.1.4 0 .6l-.4.6-.5.5c-.2.2-.3.4-.1.7.2.3.9 1.5 2 2.4 1.4 1.2 2.5 1.6 2.9 1.7.3.2.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4.1.2.1.7-.1 1.3Z" /></svg>,
  facebook: <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5"><path d="M13.5 22v-8h2.7l.4-3.2h-3.1V8.7c0-.9.3-1.6 1.6-1.6h1.7V4.2c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.4H7.7V14h2.7v8h3.1Z" /></svg>,
  x: <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5"><path d="M17.8 3h3.1l-6.8 7.8L22 21h-6.3l-4.9-6.4L5.2 21H2.1l7.3-8.3L2 3h6.5l4.4 5.9L17.8 3Zm-1.1 16.1h1.7L7.6 4.8H5.8l11 14.3Z" /></svg>,
  copy: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" /></svg>,
  instagram: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" /></svg>,
};

export default function ShareMenu({ url, title, subtitle, image, siteName, domain, locale = "tr", dark = false }: { url: string; title: string; subtitle?: string; image?: string; siteName: string; domain: string; locale?: string; dark?: boolean }) {
  const t = LABELS[locale === "en" ? "en" : "tr"];
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [igOpen, setIgOpen] = useState(false);
  const [note, setNote] = useState("");
  const shareText = `${title} — ${siteName}`;
  const encoded = encodeURIComponent(url);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const area = document.createElement("textarea");
      area.value = url;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const nativeShare = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: shareText, text: shareText, url }); } catch { /* user cancelled */ }
    } else {
      await copy();
    }
  };

  const sendInstagramMessage = async () => {
    const text = `${shareText}\n${url}`;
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
    window.open("https://www.instagram.com/", "_blank", "noopener,noreferrer");
    setNote(t.msgHint);
  };

  const downloadStory = async () => {
    if (busy) return;
    setBusy(true);
    setNote("");
    try {
      const blob = await storyImage({ title, subtitle, image, siteName, domain });
      if (blob) {
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = `${title.toLowerCase().replace(/[^a-z0-9çğıöşü]+/gi, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "paylasim"}-story.png`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 10000);
        setNote(t.storyHint);
      }
    } finally {
      setBusy(false);
    }
  };

  const item = "flex items-center gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm font-semibold text-zinc-800 transition-colors hover:bg-zinc-50";
  const iconWrap = "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zinc-950 text-white";

  return (
    <>
      <button
        type="button"
        onClick={() => { setIgOpen(false); setNote(""); setOpen(true); }}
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
        className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-zinc-950">{t.share}</h2>
          <button type="button" onClick={() => setOpen(false)} aria-label={t.close} className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-4 w-4"><path d="m6 6 12 12M6 18 18 6" /></svg>
          </button>
        </div>
        <p className="mt-1 truncate text-xs text-zinc-500">{title}</p>
        <div className="mt-4 grid gap-2">
          <a href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${url}`)}`} target="_blank" rel="noopener noreferrer" className={item} onClick={() => setOpen(false)}>
            <span className={iconWrap}>{icons.whatsapp}</span> WhatsApp
          </a>
          <a href={`https://www.facebook.com/sharer/sharer.php?u=${encoded}`} target="_blank" rel="noopener noreferrer" className={item} onClick={() => setOpen(false)}>
            <span className={iconWrap}>{icons.facebook}</span> Facebook
          </a>
          <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encoded}`} target="_blank" rel="noopener noreferrer" className={item} onClick={() => setOpen(false)}>
            <span className={iconWrap}>{icons.x}</span> X
          </a>
          <button type="button" onClick={nativeShare} className={item}>
            <span className={iconWrap}>{icons.share}</span> {locale === "en" ? "More apps…" : "Diğer uygulamalar…"}
          </button>
          <button type="button" onClick={copy} className={item}>
            <span className={iconWrap}>{icons.copy}</span> {copied ? t.copied : t.copy}
          </button>
          <button type="button" onClick={() => setIgOpen((value) => !value)} className={item}>
            <span className={`${iconWrap} bg-gradient-to-br from-fuchsia-500 via-rose-500 to-amber-400`}>{icons.instagram}</span>
            {t.instagram}
          </button>
          {igOpen && (
            <div className="grid gap-2 rounded-xl border border-fuchsia-100 bg-gradient-to-br from-fuchsia-50/60 to-amber-50/60 p-2">
              <button type="button" onClick={downloadStory} disabled={busy} className={`${item} border-fuchsia-200 disabled:opacity-60`}>
                <span className={`${iconWrap} bg-gradient-to-br from-fuchsia-500 via-rose-500 to-amber-400`}>
                  {busy ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white motion-reduce:animate-none" /> : icons.instagram}
                </span>
                {busy ? t.preparing : t.igStory}
              </button>
              <button type="button" onClick={sendInstagramMessage} className={`${item} border-fuchsia-200`}>
                <span className={`${iconWrap} bg-gradient-to-br from-fuchsia-500 via-rose-500 to-amber-400`}>{icons.instagram}</span>
                {t.igMessage}
              </button>
            </div>
          )}
        </div>
        {note && <p role="status" className="mt-3 rounded-lg bg-zinc-50 px-3 py-2 text-[11px] leading-relaxed text-zinc-600">{note}</p>}
      </dialog>
    </>
  );
}

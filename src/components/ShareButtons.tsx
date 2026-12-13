"use client";

import { useState } from "react";

const LABELS = {
  tr: { share: "Paylaş", copy: "Linki kopyala", copied: "Kopyalandı!", story: "Story görseli", preparing: "Hazırlanıyor…" },
  en: { share: "Share", copy: "Copy link", copied: "Copied!", story: "Story image", preparing: "Preparing…" },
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
  whatsapp: <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.4 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4-4.9-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.4l.9 2.1c.1.2.1.4 0 .6l-.4.6-.5.5c-.2.2-.3.4-.1.7.2.3.9 1.5 2 2.4 1.4 1.2 2.5 1.6 2.9 1.7.3.2.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4.1.2.1.7-.1 1.3Z" /></svg>,
  facebook: <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4"><path d="M13.5 22v-8h2.7l.4-3.2h-3.1V8.7c0-.9.3-1.6 1.6-1.6h1.7V4.2c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.4H7.7V14h2.7v8h3.1Z" /></svg>,
  x: <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4"><path d="M17.8 3h3.1l-6.8 7.8L22 21h-6.3l-4.9-6.4L5.2 21H2.1l7.3-8.3L2 3h6.5l4.4 5.9L17.8 3Zm-1.1 16.1h1.7L7.6 4.8H5.8l11 14.3Z" /></svg>,
  copy: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" /></svg>,
  story: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><rect x="3" y="3" width="18" height="18" rx="3" /><circle cx="9" cy="9" r="2" /><path d="m21 15-4.5-4.5L6 21" /></svg>,
};

export default function ShareButtons({ url, title, subtitle, image, siteName, domain, locale = "tr", dark = false }: { url: string; title: string; subtitle?: string; image?: string; siteName: string; domain: string; locale?: string; dark?: boolean }) {
  const t = LABELS[locale === "en" ? "en" : "tr"];
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const shareText = `${title} — ${siteName}`;
  const encoded = encodeURIComponent(url);
  const targets = [
    { key: "whatsapp", href: `https://wa.me/?text=${encodeURIComponent(`${shareText} ${url}`)}`, label: "WhatsApp" },
    { key: "facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encoded}`, label: "Facebook" },
    { key: "x", href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encoded}`, label: "X" },
  ];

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

  const downloadStory = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const blob = await storyImage({ title, subtitle, image, siteName, domain });
      if (blob) {
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = `${title.toLowerCase().replace(/[^a-z0-9çğıöşü]+/gi, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "paylasim"}-story.png`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 10000);
      }
    } finally {
      setBusy(false);
    }
  };

  const btn = dark
    ? "flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3 py-2 text-[11px] font-semibold text-zinc-200 transition-colors hover:bg-white/15"
    : "flex items-center gap-1.5 rounded-full border border-zinc-300 bg-white px-3 py-2 text-[11px] font-semibold text-zinc-700 transition-colors hover:bg-zinc-100";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className={`text-[11px] font-semibold uppercase tracking-wider ${dark ? "text-zinc-400" : "text-zinc-400"}`}>{t.share}</span>
      {targets.map((item) => (
        <a key={item.key} href={item.href} target="_blank" rel="noopener noreferrer" aria-label={item.label} title={item.label} className={btn}>
          {icons[item.key as keyof typeof icons]}
          <span className="hidden sm:inline">{item.label}</span>
        </a>
      ))}
      <button type="button" onClick={copy} aria-label={t.copy} title={t.copy} className={btn}>
        {icons.copy}
        <span className="hidden sm:inline">{copied ? t.copied : t.copy}</span>
      </button>
      <button type="button" onClick={downloadStory} disabled={busy} aria-label={t.story} title={t.story} className={btn}>
        {icons.story}
        <span className="hidden sm:inline">{busy ? t.preparing : t.story}</span>
      </button>
    </div>
  );
}

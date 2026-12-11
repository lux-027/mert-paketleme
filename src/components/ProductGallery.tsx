"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export default function ProductGallery({ image, images = [], video, name, locale }: { image: string; images?: string[]; video?: string; name: string; locale: string }) {
  const [active, setActive] = useState(0);
  const [viewer, setViewer] = useState<number | null>(null);
  const touchStart = useRef<number | null>(null);
  const swiped = useRef(false);
  const en = locale === "en";
  const photos = [...new Set([image, ...images].filter(Boolean))];
  const count = photos.length + (video ? 1 : 0);
  const selected = Math.min(active, Math.max(0, count - 1));
  const showVideo = Boolean(video) && selected === photos.length;
  const step = (delta: number) => setActive((current) => (current + delta + count) % count);

  const onTouchStart = (event: React.TouchEvent) => {
    touchStart.current = event.touches[0].clientX;
    swiped.current = false;
  };
  const onTouchEnd = (event: React.TouchEvent) => {
    if (touchStart.current === null) return;
    const dx = event.changedTouches[0].clientX - touchStart.current;
    touchStart.current = null;
    if (Math.abs(dx) > 45) {
      swiped.current = true;
      step(dx < 0 ? 1 : -1);
    }
  };
  const openViewer = () => {
    if (!showVideo && photos.length) setViewer(Math.min(selected, photos.length - 1));
  };
  const onFrameClick = () => {
    if (!swiped.current) openViewer();
    swiped.current = false;
  };

  useEffect(() => {
    if (viewer === null) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setViewer(null);
      if (event.key === "ArrowLeft") setViewer((current) => (current === null ? current : (current + photos.length - 1) % photos.length));
      if (event.key === "ArrowRight") setViewer((current) => (current === null ? current : (current + 1) % photos.length));
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [viewer, photos.length]);

  if (!count) return null;
  return (
    <div className="w-full min-w-0 max-w-full">
      <div
        role="button"
        tabIndex={0}
        aria-label={en ? "View photo larger" : "Fotoğrafı büyük görüntüle"}
        onClick={onFrameClick}
        onKeyDown={(event) => { if (event.key === "Enter") openViewer(); }}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        className={`relative flex h-60 max-h-[55svh] w-full min-w-0 cursor-zoom-in touch-pan-y items-center justify-center overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100 select-none sm:aspect-[4/3] sm:h-auto sm:max-h-none ${showVideo ? "cursor-default" : ""}`}
      >
        {showVideo ? <video src={video} controls playsInline preload="metadata" aria-label={en ? `${name} video` : `${name} videosu`} className="h-full w-full max-w-full bg-black object-contain" /> : <Image src={photos[selected] ?? photos[0]} alt={`${name} — ${selected + 1}`} fill unoptimized priority sizes="(max-width: 767px) 100vw, 50vw" className="object-contain p-2 sm:p-3" draggable={false} />}
        {!showVideo && count > 1 && <div className="absolute bottom-2 right-2 rounded-full bg-black/70 px-2.5 py-1 text-[9px] text-white sm:bottom-3 sm:right-3 sm:text-[10px]">{selected + 1} / {count}</div>}
        {!showVideo && count > 1 && (
          <>
            <button type="button" aria-label={en ? "Previous photo" : "Önceki fotoğraf"} onClick={(event) => { event.stopPropagation(); step(-1); }} className="absolute left-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-lg text-white backdrop-blur-sm transition-colors hover:bg-black/75 sm:left-3 sm:h-10 sm:w-10">‹</button>
            <button type="button" aria-label={en ? "Next photo" : "Sonraki fotoğraf"} onClick={(event) => { event.stopPropagation(); step(1); }} className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-lg text-white backdrop-blur-sm transition-colors hover:bg-black/75 sm:right-3 sm:h-10 sm:w-10">›</button>
          </>
        )}
      </div>
      {count > 1 && <div role="group" tabIndex={0} aria-label={en ? "Product media" : "Ürün görselleri"} className="mt-2 flex w-full min-w-0 max-w-full gap-1.5 overflow-x-auto overscroll-x-contain pb-2 sm:mt-3 sm:gap-2">
        {photos.map((photo, index) => <button key={photo} type="button" aria-label={en ? `View photo ${index + 1}` : `${index + 1}. fotoğrafı göster`} aria-pressed={selected === index} onClick={() => setActive(index)} className={`relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border-2 bg-white sm:h-16 sm:w-16 lg:h-20 lg:w-20 ${selected === index ? "border-zinc-950" : "border-zinc-200 hover:border-zinc-400"}`}><Image src={photo} alt="" fill unoptimized className="object-contain p-1" /></button>)}
        {video && <button type="button" aria-label={en ? "Play product video" : "Ürün videosunu göster"} aria-pressed={showVideo} onClick={() => setActive(photos.length)} className={`flex h-14 w-14 shrink-0 flex-col items-center justify-center gap-1 rounded-lg border-2 bg-zinc-950 text-white sm:h-16 sm:w-16 lg:h-20 lg:w-20 ${showVideo ? "border-zinc-500" : "border-zinc-200"}`}><svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5"><path d="m8 4 12 8-12 8Z" /></svg><span className="text-[10px]">Video</span></button>}
      </div>}
      {viewer !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={en ? `${name} photo viewer` : `${name} fotoğraf görüntüleyici`}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/40 p-3 backdrop-blur-2xl sm:p-8"
          onClick={() => setViewer(null)}
          onTouchStart={onTouchStart}
          onTouchEnd={(event) => {
            if (touchStart.current === null) return;
            const dx = event.changedTouches[0].clientX - touchStart.current;
            touchStart.current = null;
            if (Math.abs(dx) > 45) setViewer((current) => (current === null ? current : (current + (dx < 0 ? 1 : -1) + photos.length) % photos.length));
          }}
        >
          <button type="button" aria-label={en ? "Close" : "Kapat"} onClick={(event) => { event.stopPropagation(); setViewer(null); }} className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-xl text-white backdrop-blur-sm transition-colors hover:bg-white/25">✕</button>
          {photos.length > 1 && (
            <>
              <button type="button" aria-label={en ? "Previous photo" : "Önceki fotoğraf"} onClick={(event) => { event.stopPropagation(); setViewer((current) => (current === null ? current : (current + photos.length - 1) % photos.length)); }} className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-2xl text-white backdrop-blur-sm transition-colors hover:bg-white/25 sm:left-6">‹</button>
              <button type="button" aria-label={en ? "Next photo" : "Sonraki fotoğraf"} onClick={(event) => { event.stopPropagation(); setViewer((current) => (current === null ? current : (current + 1) % photos.length)); }} className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-2xl text-white backdrop-blur-sm transition-colors hover:bg-white/25 sm:right-6">›</button>
            </>
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photos[viewer] ?? photos[0]} alt={`${name} — ${viewer + 1}`} draggable={false} onClick={(event) => event.stopPropagation()} className="max-h-[80dvh] max-w-[94vw] rounded-xl object-contain shadow-2xl ring-1 ring-white/15 sm:max-h-[78vh] sm:max-w-[92vw]" />
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-white/10 px-3 py-1 text-xs text-white backdrop-blur-sm">{viewer + 1} / {photos.length}</div>
        </div>
      )}
    </div>
  );
}

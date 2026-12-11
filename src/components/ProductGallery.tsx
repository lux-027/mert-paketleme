"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const FRAME_ASPECT = 4 / 3;

export default function ProductGallery({ image, images = [], video, name, locale }: { image: string; images?: string[]; video?: string; name: string; locale: string }) {
  const [active, setActive] = useState(0);
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);
  const touchStart = useRef<number | null>(null);
  const en = locale === "en";
  const photos = [...new Set([image, ...images].filter(Boolean))];
  const count = photos.length + (video ? 1 : 0);
  const selected = Math.min(active, Math.max(0, count - 1));
  const showVideo = Boolean(video) && selected === photos.length;
  const step = (delta: number) => setActive((current) => (current + delta + count) % count);

  useEffect(() => setDims(null), [selected]);

  const onTouchStart = (event: React.TouchEvent) => {
    touchStart.current = event.touches[0].clientX;
  };
  const onTouchEnd = (event: React.TouchEvent) => {
    if (touchStart.current === null) return;
    const dx = event.changedTouches[0].clientX - touchStart.current;
    touchStart.current = null;
    if (Math.abs(dx) > 45) step(dx < 0 ? 1 : -1);
  };

  const photoAspect = dims && dims.h > 0 ? dims.w / dims.h : null;
  const showSideStack = !showVideo && photoAspect !== null && photoAspect < FRAME_ASPECT * 0.82;
  const sideGap = showSideStack && photoAspect !== null ? (1 - photoAspect / FRAME_ASPECT) / 2 : 0;
  const sidePhotos = showSideStack ? photos.map((photo, index) => ({ photo, index })).filter(({ index }) => index !== selected).slice(0, 4) : [];

  if (!count) return null;
  return (
    <div className="w-full min-w-0 max-w-full">
      <div
        role="group"
        aria-label={en ? "Product viewer" : "Ürün görüntüleyici"}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        className="relative flex aspect-[4/3] w-full min-w-0 touch-pan-y items-center justify-center overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100 select-none"
      >
        {showVideo ? <video src={video} controls playsInline preload="metadata" aria-label={en ? `${name} video` : `${name} videosu`} className="h-full w-full max-w-full bg-black object-contain" /> : <Image src={photos[selected] ?? photos[0]} alt={`${name} — ${selected + 1}`} fill unoptimized priority sizes="(max-width: 767px) 100vw, 50vw" className="object-contain p-2 sm:p-3" draggable={false} onLoad={(event) => setDims({ w: event.currentTarget.naturalWidth, h: event.currentTarget.naturalHeight })} />}
        {!showVideo && count > 1 && <div className="absolute bottom-2 left-2 rounded-full bg-black/70 px-2.5 py-1 text-[9px] text-white sm:bottom-3 sm:left-3 sm:text-[10px]">{selected + 1} / {count}</div>}
        {!showVideo && count > 1 && !showSideStack && (
          <>
            <button type="button" aria-label={en ? "Previous photo" : "Önceki fotoğraf"} onClick={(event) => { event.stopPropagation(); step(-1); }} className="absolute left-2 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-lg text-white backdrop-blur-sm transition-colors hover:bg-black/75 sm:left-3 sm:h-10 sm:w-10">‹</button>
            <button type="button" aria-label={en ? "Next photo" : "Sonraki fotoğraf"} onClick={(event) => { event.stopPropagation(); step(1); }} className="absolute right-2 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-lg text-white backdrop-blur-sm transition-colors hover:bg-black/75 sm:right-3 sm:h-10 sm:w-10">›</button>
          </>
        )}
        {sidePhotos.length > 0 && photoAspect !== null && (
          <div className="absolute bottom-2 top-2 z-10 flex flex-col gap-1.5 overflow-hidden" style={{ left: `${((1 + photoAspect / FRAME_ASPECT) / 2) * 100}%`, width: `${sideGap * 100}%`, maxWidth: "32%" }}>
            {sidePhotos.map(({ photo, index }) => (
              <button key={photo} type="button" aria-label={en ? `View photo ${index + 1}` : `${index + 1}. fotoğrafı göster`} onClick={() => setActive(index)} className="relative min-h-0 flex-1 overflow-hidden rounded-lg border border-zinc-200 bg-white">
                <Image src={photo} alt="" fill unoptimized className="object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>
      {count > 1 && <div role="group" tabIndex={0} aria-label={en ? "Product media" : "Ürün görselleri"} className="mt-2 flex w-full min-w-0 max-w-full gap-1.5 overflow-x-auto overscroll-x-contain pb-2 sm:mt-3 sm:gap-2">
        {photos.map((photo, index) => <button key={photo} type="button" aria-label={en ? `View photo ${index + 1}` : `${index + 1}. fotoğrafı göster`} aria-pressed={selected === index} onClick={() => setActive(index)} className={`relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border-2 bg-white sm:h-16 sm:w-16 lg:h-20 lg:w-20 ${selected === index ? "border-zinc-950" : "border-zinc-200 hover:border-zinc-400"}`}><Image src={photo} alt="" fill unoptimized className="object-contain p-1" /></button>)}
        {video && <button type="button" aria-label={en ? "Play product video" : "Ürün videosunu göster"} aria-pressed={showVideo} onClick={() => setActive(photos.length)} className={`flex h-14 w-14 shrink-0 flex-col items-center justify-center gap-1 rounded-lg border-2 bg-zinc-950 text-white sm:h-16 sm:w-16 lg:h-20 lg:w-20 ${showVideo ? "border-zinc-500" : "border-zinc-200"}`}><svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5"><path d="m8 4 12 8-12 8Z" /></svg><span className="text-[10px]">Video</span></button>}
      </div>}
    </div>
  );
}

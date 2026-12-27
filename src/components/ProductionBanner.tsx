"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

export default function ProductionBanner({ locale }: { locale: string }) {
  const en = locale === "en";
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!document.hidden) setActive((current) => (current + 1) % 4);
    }, 5000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="relative isolate min-w-0 w-full py-2">
    <section
      aria-label={en ? "Our production facility" : "Üretim tesisimiz"}
      aria-roledescription={en ? "carousel" : "slayt gösterisi"}
      className="relative isolate mx-auto md:ml-auto md:mr-0 w-[92%] sm:w-full max-w-2xl rounded-2xl sm:rounded-3xl border border-zinc-600/70 ring-4 ring-white/5 shadow-2xl shadow-black/60 overflow-hidden bg-zinc-950 text-white"
    >
      <div className="relative aspect-video max-h-[340px] bg-black">
      {[1, 2, 3, 4].map((image, index) => (
        <div key={image} aria-hidden={active !== index} className={`absolute inset-0 transition-opacity duration-1000 motion-reduce:transition-none ${active === index ? "opacity-100" : "opacity-0"}`}>
          <Image src={`/production-${image}.webp${image === 3 ? "?v=2" : ""}`} alt={en ? `Mert Makina production facility ${image}` : `Mert Makina üretim tesisi ${image}`} width={1376} height={768} unoptimized priority={index === 0} className="absolute inset-0 h-full w-full object-cover" />
        </div>
      ))}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/60 to-transparent" />
      <div className="absolute inset-x-0 bottom-3 flex items-center justify-center gap-1.5 px-4">
        {[0, 1, 2, 3].map((index) => (
          <button key={index} type="button" aria-label={en ? `Show image ${index + 1}` : `${index + 1}. görseli göster`} aria-pressed={active === index} onClick={() => setActive(index)} className="flex h-6 flex-1 items-center justify-center rounded focus-visible:outline-2 focus-visible:outline-white">
            <span className={`h-1 w-full max-w-14 rounded-full transition-colors ${active === index ? "bg-white" : "bg-white/40"}`} />
          </button>
        ))}
      </div>
      </div>
    </section>
    </div>
  );
}

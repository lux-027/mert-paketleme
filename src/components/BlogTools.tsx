"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

const STEPS = [
  "Konu belirleniyor",
  "Türkçe içerik yazılıyor",
  "İngilizce çeviri hazırlanıyor",
  "Görsel üretiliyor",
  "Taslak kaydediliyor",
];

function AiProgress({ step }: { step: number }) {
  const progress = Math.min(96, ((step + 1) / STEPS.length) * 100);
  const [top, setTop] = useState(0);
  const banner = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const main = document.querySelector<HTMLElement>("main");
    const element = banner.current;
    if (!main || !element) return;
    const pad = parseFloat(getComputedStyle(main).paddingTop) || 0;
    main.style.paddingTop = `${pad + element.getBoundingClientRect().height}px`;
    return () => { main.style.paddingTop = ""; };
  }, []);
  useEffect(() => {
    const measure = () => {
      const header = document.querySelector("header");
      setTop(header ? Math.max(0, header.getBoundingClientRect().bottom) : 0);
    };
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, { passive: true });
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure);
    };
  }, []);
  return (
    <div ref={banner} className="fixed inset-x-0 z-50 border-b border-zinc-200 bg-white/95 shadow-lg backdrop-blur" style={{ top }}>
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-3 py-3 sm:px-4">
        <span className="relative flex h-9 w-9 shrink-0 items-center justify-center">
          <span className="absolute inset-0 animate-ping rounded-full bg-blue-300/30 motion-reduce:hidden" />
          <span className="h-4 w-4 rounded-full bg-gradient-to-br from-sky-400 via-blue-500 to-violet-500" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-zinc-900 sm:text-sm">AI taslak üretiyor</p>
          <p className="truncate text-[11px] text-zinc-500 sm:text-xs">{STEPS[step]}…</p>
        </div>
        <span className="shrink-0 rounded-full bg-zinc-100 px-2.5 py-1 text-[11px] font-semibold tabular-nums text-zinc-600">%{Math.round(progress)}</span>
      </div>
      <div className="h-1 w-full bg-zinc-100">
        <div
          className="h-full bg-gradient-to-r from-sky-400 via-blue-500 to-violet-500 transition-all duration-700 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

function useStepProgress(pending: boolean) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!pending) return;
    const timer = setInterval(() => {
      setStep((current) => Math.min(current + 1, STEPS.length - 1));
    }, 9000);
    return () => clearInterval(timer);
  }, [pending]);
  return { step: pending ? step : -1, resetStep: () => setStep(0) };
}

export function GenerateDraftButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const { step, resetStep } = useStepProgress(pending);

  const generate = async () => {
    if (pending) return;
    resetStep();
    setPending(true);
    setError("");
    let lastError = "Taslak üretilemedi.";
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const response = await fetch("/api/admin/blog/generate", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: "{}",
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data?.error || "Taslak üretilemedi.");
        setPending(false);
        router.refresh();
        return;
      } catch (err) {
        lastError = err instanceof Error ? err.message : "Taslak üretilemedi.";
        if (attempt < 2) await new Promise((resolve) => setTimeout(resolve, 3000));
      }
    }
    setError(`${lastError} (3 deneme yapıldı)`);
    setPending(false);
  };

  return (
    <>
      {step >= 0 && <AiProgress step={step} />}
      {error && (
        <div role="alert" className="w-full rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[11px] font-medium text-red-600">
          {error}
        </div>
      )}
      <span className="inline-flex rounded-full bg-gradient-to-r from-sky-400 via-blue-500 to-violet-500 p-px shadow-sm transition-shadow hover:shadow-md">
        <button
          type="button"
          onClick={generate}
          disabled={pending}
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-zinc-800 transition-colors hover:bg-zinc-50 active:bg-zinc-100 disabled:cursor-wait disabled:opacity-70 sm:px-5 sm:text-sm"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className={`h-4 w-4 shrink-0 ${pending ? "animate-spin motion-reduce:animate-none" : ""}`}>
            <defs>
              <linearGradient id="gemini-grad" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor="#38bdf8" /><stop offset="0.5" stopColor="#3b82f6" /><stop offset="1" stopColor="#8b5cf6" />
              </linearGradient>
            </defs>
            {pending
              ? <path d="M12 2a10 10 0 1 0 10 10" fill="none" stroke="url(#gemini-grad)" strokeWidth="2.5" strokeLinecap="round" />
              : <path d="M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.9L12 3Z" fill="url(#gemini-grad)" />}
          </svg>
          <span className="sm:hidden">{pending ? "AI yazıyor…" : "AI taslak"}</span>
          <span className="hidden sm:inline">{pending ? "AI yazıyor…" : "AI ile yeni taslak"}</span>
        </button>
      </span>
    </>
  );
}

export function RegenerateDraft({ postId }: { postId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const { step, resetStep } = useStepProgress(pending);

  const regenerate = async () => {
    if (pending) return;
    resetStep();
    setPending(true);
    setError("");
    let lastError = "Taslak üretilemedi.";
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const response = await fetch("/api/admin/blog/generate", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ postId, feedback }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data?.error || "Taslak üretilemedi.");
        setPending(false);
        setOpen(false);
        setFeedback("");
        router.refresh();
        return;
      } catch (err) {
        lastError = err instanceof Error ? err.message : "Taslak üretilemedi.";
        if (attempt < 2) await new Promise((resolve) => setTimeout(resolve, 3000));
      }
    }
    setError(`${lastError} (3 deneme yapıldı)`);
    setPending(false);
  };

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="w-full rounded-lg border border-bg-blue-200 bg-bg-blue-50 px-3 py-2 text-[10px] font-semibold text-text-blue-700 hover:bg-bg-blue-100 sm:w-auto sm:px-3 sm:py-2 sm:text-xs">
        Yeniden üret
      </button>
    );
  }
  return (
    <div className="col-span-full w-full rounded-xl border border-bg-blue-200 bg-bg-blue-50/60 p-3">
      {step >= 0 && <AiProgress step={step} />}
      <label className="text-[11px] font-semibold text-text-blue-900" htmlFor={`fb-${postId}`}>
        Ne değiştirsin? (opsiyonel — örn. “daha kısa olsun”, “teknik detay ekle”, “başka konu seç”)
      </label>
      <textarea
        id={`fb-${postId}`}
        value={feedback}
        onChange={(event) => setFeedback(event.target.value)}
        rows={2}
        maxLength={1000}
        className="mt-1.5 w-full rounded-lg border border-bg-blue-200 bg-white px-3 py-2 text-xs text-zinc-800 focus:outline-none focus:ring-2 focus:ring-ring-blue-300"
        placeholder="Geri bildirim yazın…"
      />
      {error && <p role="alert" className="mt-1 text-[11px] text-red-600">{error}</p>}
      <div className="mt-2 flex gap-2">
        <button type="button" onClick={regenerate} disabled={pending} className="rounded-lg bg-gradient-to-r from-blue-500 to-bg-blue-500 px-3 py-2 text-xs font-semibold text-white hover:brightness-110 disabled:opacity-60">
          {pending ? "Üretiliyor…" : "Üret"}
        </button>
        <button type="button" onClick={() => { setOpen(false); setError(""); }} className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs font-semibold text-zinc-600 hover:bg-zinc-100">
          Vazgeç
        </button>
      </div>
    </div>
  );
}

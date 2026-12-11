"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const STEPS = [
  "Konu belirleniyor",
  "Türkçe içerik yazılıyor",
  "İngilizce çeviri hazırlanıyor",
  "Görsel eşleştiriliyor",
  "Taslak kaydediliyor",
];

function AiProgress({ step }: { step: number }) {
  const progress = Math.min(96, ((step + 1) / STEPS.length) * 100);
  return (
    <div className="w-full">
      <div className="relative h-1.5 overflow-hidden rounded-full bg-zinc-200">
        <div
          className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-fuchsia-500 transition-all duration-700 ease-out"
          style={{ width: `${progress}%` }}
        />
        <div aria-hidden="true" className="absolute inset-0 animate-pulse bg-gradient-to-r from-transparent via-white/50 to-transparent" />
      </div>
      <div className="mt-2.5 flex items-center justify-center">
        <div className="flex items-center gap-2.5 rounded-full border border-violet-200 bg-gradient-to-r from-violet-50 to-fuchsia-50 px-4 py-1.5 text-[11px] font-semibold text-violet-800 shadow-sm">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-fuchsia-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-fuchsia-500" />
          </span>
          <span>Adım {step + 1}/{STEPS.length}</span>
          <span className="text-violet-300">•</span>
          <span>{STEPS[step]}</span>
          <span className="text-violet-300">•</span>
          <span className="tabular-nums text-violet-500">%{Math.round(progress)}</span>
        </div>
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
    try {
      const response = await fetch("/api/admin/blog/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: "{}",
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "Taslak üretilemedi.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Taslak üretilemedi.");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className={`flex flex-col items-end gap-1 ${step >= 0 ? "w-full" : ""}`}>
      {step >= 0 && <AiProgress step={step} />}
      <button
        type="button"
        onClick={generate}
        disabled={pending}
        className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-blue-500 via-violet-500 to-fuchsia-500 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-violet-500/30 transition-all duration-300 hover:shadow-xl hover:shadow-violet-500/40 hover:brightness-110 active:scale-95 disabled:cursor-wait disabled:opacity-70 disabled:hover:brightness-100 sm:text-sm"
      >
        <span aria-hidden="true" className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full motion-reduce:hidden" />
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className={`h-4 w-4 shrink-0 ${pending ? "animate-spin motion-reduce:animate-none" : ""}`}>
          {pending ? <path d="M12 2a10 10 0 1 0 10 10" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /> : <g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><circle cx="12" cy="12" r="7" /><path d="M19 12h3M17 17l2.1 2.1M12 19v3M7 17l-2.1 2.1M5 12H2M7 7 4.9 4.9M12 5V2M17 7l2.1-2.1" /><circle cx="12" cy="12" r="3" strokeWidth="2" /></g>}
        </svg>
        {pending ? "AI yazıyor…" : "AI ile yeni taslak"}
      </button>
      {error && <p role="alert" className="max-w-56 text-right text-[11px] text-red-600">{error}</p>}
    </div>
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
    try {
      const response = await fetch("/api/admin/blog/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ postId, feedback }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "Taslak üretilemedi.");
      setOpen(false);
      setFeedback("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Taslak üretilemedi.");
    } finally {
      setPending(false);
    }
  };

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="w-full rounded-lg border border-violet-200 bg-violet-50 px-3 py-2 text-[10px] font-semibold text-violet-700 hover:bg-violet-100 sm:w-auto sm:px-3 sm:py-2 sm:text-xs">
        Yeniden üret
      </button>
    );
  }
  return (
    <div className="col-span-full w-full rounded-xl border border-violet-200 bg-violet-50/60 p-3">
      {step >= 0 && <AiProgress step={step} />}
      <label className="text-[11px] font-semibold text-violet-900" htmlFor={`fb-${postId}`}>
        Ne değiştirsin? (opsiyonel — örn. “daha kısa olsun”, “teknik detay ekle”, “başka konu seç”)
      </label>
      <textarea
        id={`fb-${postId}`}
        value={feedback}
        onChange={(event) => setFeedback(event.target.value)}
        rows={2}
        maxLength={1000}
        className="mt-1.5 w-full rounded-lg border border-violet-200 bg-white px-3 py-2 text-xs text-zinc-800 focus:outline-none focus:ring-2 focus:ring-violet-300"
        placeholder="Geri bildirim yazın…"
      />
      {error && <p role="alert" className="mt-1 text-[11px] text-red-600">{error}</p>}
      <div className="mt-2 flex gap-2">
        <button type="button" onClick={regenerate} disabled={pending} className="rounded-lg bg-gradient-to-r from-blue-500 to-violet-500 px-3 py-2 text-xs font-semibold text-white hover:brightness-110 disabled:opacity-60">
          {pending ? "Üretiliyor…" : "Üret"}
        </button>
        <button type="button" onClick={() => { setOpen(false); setError(""); }} className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs font-semibold text-zinc-600 hover:bg-zinc-100">
          Vazgeç
        </button>
      </div>
    </div>
  );
}

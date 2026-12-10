"use client";

import { useEffect, useRef, useState } from "react";

type ConfirmRequest = { message: string; resolve: (ok: boolean) => void };

export function siteConfirm(message: string): Promise<boolean> {
  return new Promise((resolve) => {
    window.dispatchEvent(new CustomEvent<ConfirmRequest>("site-confirm", { detail: { message, resolve } }));
  });
}

export default function SiteConfirm() {
  const dialog = useRef<HTMLDialogElement>(null);
  const pending = useRef<ConfirmRequest | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const onRequest = (event: Event) => {
      const detail = (event as CustomEvent<ConfirmRequest>).detail;
      if (pending.current) pending.current.resolve(false);
      pending.current = detail;
      setMessage(detail.message);
      dialog.current?.showModal();
    };
    window.addEventListener("site-confirm", onRequest);
    return () => window.removeEventListener("site-confirm", onRequest);
  }, []);

  const answer = (ok: boolean) => {
    pending.current?.resolve(ok);
    pending.current = null;
    dialog.current?.close();
  };

  return (
    <dialog
      ref={dialog}
      aria-label="Onay gerekli"
      onCancel={(event) => { event.preventDefault(); answer(false); }}
      onClick={(event) => { if (event.target === event.currentTarget) answer(false); }}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm"
    >
      <h2 className="text-sm font-semibold text-zinc-950">Onay gerekli</h2>
      <p className="mt-3 max-h-48 overflow-y-auto whitespace-pre-line text-sm leading-relaxed text-zinc-600">{message}</p>
      <div className="mt-5 flex gap-2">
        <button type="button" onClick={() => answer(false)} className="flex-1 rounded-xl border border-zinc-300 px-4 py-2.5 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-100">Vazgeç</button>
        <button type="button" onClick={() => answer(true)} className="flex-1 rounded-xl bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800">Onayla</button>
      </div>
    </dialog>
  );
}

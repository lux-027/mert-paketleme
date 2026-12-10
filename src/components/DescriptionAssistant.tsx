"use client";

import { useRef, useState } from "react";

const areaClass =
  "mt-1.5 border border-zinc-200 bg-zinc-50 rounded-xl px-3 py-3 text-sm w-full min-h-28 focus:outline-none focus:ring-2 focus:ring-zinc-300 focus:border-zinc-500 transition-colors";

export default function DescriptionAssistant({ defaultValue = "" }: { defaultValue?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function improve() {
    const form = wrap.current?.closest("form");
    const name = form?.querySelector<HTMLInputElement>('input[name="name"]')?.value.trim() ?? "";
    const radio = form?.querySelector<HTMLInputElement>('input[name="categoryId"]:checked');
    const category = radio?.closest("label")?.textContent?.replace(/\s+/g, " ").trim() ?? "";
    const text = area.current?.value ?? "";
    if (!text.trim()) {
      setError("Önce açıklama metnini yapıştırın.");
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/admin/description", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, category, text }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || typeof data.description !== "string") throw new Error(data.error || "Açıklama düzenlenemedi.");
      if (area.current) {
        area.current.value = data.description;
        area.current.dispatchEvent(new Event("input", { bubbles: true }));
      }
      setMessage(data.mode === "ai" ? "AI ile düzenlendi." : "Metin otomatik düzenlendi.");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "İşlem başarısız oldu.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div ref={wrap} className="min-w-0 sm:col-span-2 lg:col-span-3">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor="product-description" className="text-xs text-zinc-500">Açıklama</label>
        <button
          type="button"
          onClick={improve}
          disabled={busy}
          className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3.5 py-2 text-[11px] font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-zinc-800 hover:shadow-md disabled:cursor-wait disabled:opacity-50 disabled:hover:translate-y-0"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5 text-amber-300"><path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4Z" /></svg>
          {busy ? "Düzenleniyor…" : "AI ile düzenle"}
        </button>
      </div>
      <textarea
        id="product-description"
        ref={area}
        name="description"
        rows={4}
        defaultValue={defaultValue}
        placeholder="Ürün açıklamasını buraya yapıştırın; “AI ile düzenle” sabit şablona dönüştürür."
        className={areaClass}
      />
      {error && <p role="alert" className="mt-2 text-[11px] text-red-600">{error}</p>}
      {!error && message && <p role="status" className="mt-2 text-[11px] text-zinc-500">{message}</p>}
    </div>
  );
}

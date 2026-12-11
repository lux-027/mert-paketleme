"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createSeriesAction } from "@/app/admin/actions";

export default function SerialField({ series, nextByPrefix, defaultValue = "" }: { series: string[]; nextByPrefix: Record<string, string>; defaultValue?: string }) {
  const router = useRouter();
  const [value, setValue] = useState(defaultValue);
  const [selected, setSelected] = useState(() => {
    const prefix = defaultValue?.match(/^([A-Za-z]+)-/)?.[1]?.toUpperCase() ?? "";
    return series.includes(prefix) ? prefix : "";
  });
  const [creating, setCreating] = useState(false);
  const [prefix, setPrefix] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const currentPrefix = defaultValue?.match(/^([A-Za-z]+)-/)?.[1]?.toUpperCase() ?? "";
  const showCurrent = Boolean(defaultValue) && !series.includes(currentPrefix);

  const pick = (item: string) => {
    setSelected(item);
    setValue(nextByPrefix[item] ?? `${item}-001`);
  };

  const create = async () => {
    if (busy) return;
    setBusy(true);
    setError("");
    const data = new FormData();
    data.set("prefix", prefix);
    const result = await createSeriesAction(data);
    setBusy(false);
    if (result?.error) {
      setError(result.error);
      return;
    }
    const clean = prefix.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    setCreating(false);
    setPrefix("");
    pick(clean);
    router.refresh();
  };

  return (
    <div>
      <label className="text-xs text-zinc-500" htmlFor="product-serial">Seri No</label>
      <input type="hidden" name="serial" value={value} />
      <div className="mt-1.5 flex gap-2">
        <select
          id="product-serial"
          value={selected}
          onChange={(event) => pick(event.target.value)}
          className="mt-0 min-w-0 flex-1 border border-zinc-200 bg-zinc-50 rounded-xl px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-300 focus:border-zinc-500 transition-colors"
        >
          <option value="" disabled hidden>Seç…</option>
          {series.map((item) => <option key={item} value={item}>{item}</option>)}
          {showCurrent && <option value="__current">{defaultValue} (mevcut)</option>}
        </select>
        <button
          type="button"
          onClick={() => { setCreating((open) => !open); setError(""); }}
          className="shrink-0 rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-100"
        >
          {creating ? "Vazgeç" : "+ Oluştur"}
        </button>
      </div>
      {creating && (
        <div className="mt-2 flex gap-2">
          <input
            value={prefix}
            onChange={(event) => setPrefix(event.target.value.toUpperCase())}
            onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); void create(); } }}
            placeholder="Seri kodu (örn. ETG)"
            maxLength={12}
            className="min-w-0 flex-1 border border-zinc-200 bg-zinc-50 rounded-xl px-3 py-2.5 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-zinc-300"
          />
          <button
            type="button"
            onClick={() => void create()}
            disabled={busy || prefix.trim().length < 2}
            className="shrink-0 rounded-xl bg-zinc-950 px-3 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-50"
          >
            {busy ? "…" : "Oluştur"}
          </button>
        </div>
      )}
      {error && <p role="alert" className="mt-1.5 text-[11px] text-red-600">{error}</p>}
      {value && <p className="mt-1.5 text-[11px] font-medium text-zinc-500">Atanan: {value}</p>}
    </div>
  );
}

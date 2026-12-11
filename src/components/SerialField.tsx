"use client";

import { useState } from "react";

type Suggestion = { prefix: string; next: string };

export default function SerialField({ suggestions, defaultValue = "" }: { suggestions: Suggestion[]; defaultValue?: string }) {
  const [value, setValue] = useState(defaultValue);
  const byPrefix = new Map(suggestions.map((item) => [item.prefix, item.next]));

  const completePrefix = (raw: string) => {
    const clean = raw.trim().toUpperCase();
    if (!/^[A-Z]{2,12}$/.test(clean)) return;
    setValue(byPrefix.get(clean) ?? `${clean}-001`);
  };

  return (
    <div>
      <label className="text-xs text-zinc-500" htmlFor="product-serial">Seri No</label>
      <input
        id="product-serial"
        name="serial"
        value={value}
        onChange={(event) => setValue(event.target.value.toUpperCase())}
        onBlur={(event) => completePrefix(event.target.value)}
        list="serial-suggestions"
        placeholder="SRG-001"
        maxLength={40}
        className="mt-1.5 border border-zinc-200 bg-zinc-50 rounded-xl px-3 py-3 text-sm w-full uppercase focus:outline-none focus:ring-2 focus:ring-zinc-300 focus:border-zinc-500 transition-colors"
      />
      <datalist id="serial-suggestions">
        {suggestions.map((item) => <option key={item.prefix} value={item.next}>{item.prefix} serisi</option>)}
      </datalist>
      {suggestions.length > 0 && (
        <div className="mt-1.5 flex flex-wrap gap-1">
          {suggestions.map((item) => (
            <button
              key={item.prefix}
              type="button"
              onClick={() => setValue(item.next)}
              className="rounded-full border border-zinc-200 bg-white px-2 py-0.5 text-[10px] font-medium text-zinc-600 hover:border-zinc-400 hover:text-black"
              title={`${item.prefix} serisinin sonraki numarası`}
            >
              {item.prefix} → {item.next}
            </button>
          ))}
        </div>
      )}
      <p className="mt-1 text-[10px] text-zinc-400">Sadece harf yazıp alandan çıkınca otomatik numara önerilir (örn. ETG → ETG-001).</p>
    </div>
  );
}

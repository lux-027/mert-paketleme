import type { FaqItem } from "@/lib/faq";

export default function Faq({ items, title }: { items: FaqItem[]; title: string }) {
  if (!items.length) return null;
  return (
    <section aria-label={title} className="mt-10 min-w-0 border-t border-zinc-200 pt-7 sm:mt-14 sm:pt-10">
      <h2 className="mb-5 text-lg font-bold tracking-tight sm:text-xl">{title}</h2>
      <dl className="grid min-w-0 gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <div key={item.question} className="min-w-0 rounded-2xl border border-zinc-200 bg-white p-4 sm:p-5">
            <dt className="flex items-start gap-2.5 text-sm font-semibold text-zinc-900">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 h-4 w-4 shrink-0 text-blue-500">
                <circle cx="12" cy="12" r="10" />
                <path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3" />
                <path d="M12 17h.01" />
              </svg>
              {item.question}
            </dt>
            <dd className="mt-2.5 pl-6.5 text-sm leading-relaxed text-zinc-600">{item.answer}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

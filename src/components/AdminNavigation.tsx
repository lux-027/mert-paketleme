"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin", label: "Genel Bakış", path: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z" },
  { href: "/admin/categories", label: "Kategoriler", path: "M3 7V5a2 2 0 0 1 2-2h4l2 3h8a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM3 10h18" },
  { href: "/admin/products", label: "Ürünler", path: "m12 3 9 5v9l-9 5-9-5V8ZM3 8l9 5 9-5M12 13v9M7.5 5.5l9 5" },
  { href: "/admin/blog", label: "Blog", path: "M4 3h16v18H4ZM8 7h8M8 11h8M8 15h5" },
];

export default function AdminNavigation() {
  const pathname = usePathname();
  return (
    <nav aria-label="Yönetim menüsü" className="grid w-full grid-cols-4 gap-1.5 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:justify-center sm:gap-2">
      {links.map(({ href, label, path }) => {
        const active = pathname === href;
        return <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`flex items-center justify-center gap-1 whitespace-nowrap rounded-xl border px-1.5 py-2 text-[10px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-white sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm ${active ? "border-white bg-white text-black shadow-md" : "border-white/10 bg-white/5 text-zinc-400 hover:border-white/25 hover:bg-white/10 hover:text-white"}`}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4"><path d={path} /></svg><span className="truncate">{label}</span></Link>;
      })}
    </nav>
  );
}

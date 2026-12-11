import type { Metadata } from "next";
import Link from "next/link";
import { auth, signOut } from "@/auth";
import AdminNavigation from "@/components/AdminNavigation";
import SiteConfirm from "@/components/SiteConfirm";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  return (
    <div className="min-h-screen bg-zinc-200/70">
      <header className="bg-black border-b border-white/10 text-white">
        <div className="max-w-screen-2xl mx-auto px-3 sm:px-4 pt-4 sm:pt-5 pb-3 sm:pb-4">
          <div className="flex items-center gap-3">
            <div className="flex flex-1 justify-start">
              <Link href="/admin" className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-zinc-700 bg-gradient-to-b from-zinc-800 to-zinc-950 px-2.5 text-[11px] font-medium tracking-wide text-zinc-200 shadow-sm transition-colors hover:text-white sm:h-9 sm:gap-2 sm:px-3 sm:text-xs">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-3.5 w-3.5 text-zinc-400"><path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6Z" /><path d="m8.5 12 2.5 2.5 4.5-5" /></svg>
                Admin
                <span aria-label={session ? "Oturum açık" : "Giriş gerekli"} className={`h-1.5 w-1.5 rounded-full ${session ? "bg-emerald-400 shadow-[0_0_6px_#34d39980]" : "bg-zinc-500"}`} />
              </Link>
            </div>
            <Link href="/admin" className="flex items-center gap-2 font-bold">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.png" alt="Mert Packing Machine" className="h-9 w-auto invert" />
            </Link>
            <div className="flex flex-1 items-center justify-end gap-3">
              {session && (
                <>
                <div className="hidden xl:block max-w-44 truncate text-xs text-zinc-500" title={session.user?.email ?? ""}>{session.user?.email}</div>
                <form
                  action={async () => {
                    "use server";
                    await signOut({ redirectTo: "/admin/login" });
                  }}
                >
                  <button title="Çıkış yap" aria-label="Çıkış yap" className="flex h-8 items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 text-[11px] text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white sm:h-9 sm:gap-2 sm:px-3 sm:text-xs">
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-4 w-4"><path d="M9 4H4v16h5m6-13 5 5-5 5m-6-5h11" /></svg>Çıkış yap
                  </button>
                </form>
                </>
              )}
            </div>
          </div>
          {session && <div className="mt-3"><AdminNavigation /></div>}
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-3 sm:px-4 py-5 sm:py-8">{children}</main>
      <SiteConfirm />
    </div>
  );
}

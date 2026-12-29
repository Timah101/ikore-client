"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useState, type ReactNode } from "react";
import { ClientLogo } from "@/components/client-logo";
import { ClientProfileProvider, useClientProfile } from "@/features/profile/profile-context";
import type { ClientSession } from "@/lib/auth";

const navigation = [["Home", "/dashboard"], ["Catalogue", "/procure"], ["Orders", "/orders"], ["History", "/history"]] as const;

export function ClientShell({ session, children }: { session: ClientSession; children: ReactNode }) {
  return <ClientProfileProvider>
    <ShellHeader session={session} />
    <main className="mx-auto w-full max-w-[1320px] px-4 pb-24 pt-8 sm:px-8 sm:pt-12">{children}</main>
  </ClientProfileProvider>;
}

function ShellHeader({ session }: { session: ClientSession }) {
  const pathname = usePathname();
  const router = useRouter();
  const { profile } = useClientProfile();
  const menu = useRef<HTMLDialogElement>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const accountName = profile?.businessName ?? session.email;
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  async function logout() {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  }

  return <header className="sticky top-0 z-30 bg-[var(--forest-deep)] text-white [&_:focus-visible]:outline-white">
    <div className="mx-auto flex h-[68px] max-w-[1320px] items-center gap-4 px-4 sm:px-8">
      <Link href="/dashboard" className="brand-type text-2xl">Ikore</Link>
      <nav className="ml-8 hidden h-full gap-1 md:flex" aria-label="Main">
        {navigation.map(([label, href]) => <Link key={href} href={href} aria-current={isActive(href) ? "page" : undefined} className={`flex items-center border-y-[3px] border-t-transparent px-3 text-[0.9375rem] font-medium ${isActive(href) ? "border-b-[var(--sage)] text-white" : "border-b-transparent text-white/75 hover:text-white"}`}>{label}</Link>)}
      </nav>
      <div className="ml-auto flex min-w-0 items-center gap-5">
        <Link href="/profile" aria-label={`${accountName}, business profile`} className="flex min-w-0 items-center gap-2.5 rounded-md">
          <ClientLogo name={accountName} url={profile?.logoUrl} />
          <span className="hidden max-w-52 truncate text-[0.9375rem] font-semibold sm:block">{accountName}</span>
        </Link>
        <button className="hidden whitespace-nowrap text-[0.9375rem] font-medium text-white/75 hover:text-white md:block" disabled={loggingOut} onClick={logout}>{loggingOut ? "Signing out" : "Sign out"}</button>
        <button className="rounded-md border border-white/35 px-3.5 py-2 text-[0.9375rem] font-semibold md:hidden" onClick={() => menu.current?.showModal()}>Menu</button>
      </div>
    </div>
    <dialog ref={menu} aria-label="Menu" className="ml-auto mr-0 h-dvh max-h-none w-[85%] max-w-sm bg-[var(--forest-deep)] text-white backdrop:bg-black/50" onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      <div className="flex h-full flex-col p-6">
        <button className="self-end rounded-md border border-white/35 px-3.5 py-2 text-[0.9375rem] font-semibold" onClick={() => menu.current?.close()}>Close</button>
        <nav className="mt-4 flex flex-col" aria-label="Main">
          {[...navigation, ["Business profile", "/profile"] as const].map(([label, href]) => <Link key={href} href={href} onClick={() => menu.current?.close()} aria-current={isActive(href) ? "page" : undefined} className={`brand-type py-3 text-2xl ${isActive(href) ? "text-[var(--sage)]" : "text-white"}`}>{label}</Link>)}
        </nav>
        <div className="mt-auto border-t border-white/20 pt-5">
          <p className="truncate text-sm text-white/75">{session.email}</p>
          <button className="mt-3 font-semibold" disabled={loggingOut} onClick={logout}>{loggingOut ? "Signing out" : "Sign out"}</button>
        </div>
      </div>
    </dialog>
  </header>;
}

"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Header } from "./Header";
import { MobileNav } from "./MobileNav";

/*
 * Meniji koji znaju trenutnu adresu (za označavanje aktivnog linka).
 * U layoutu su unutar <Suspense>: statički dio stranice prikazuje meni bez oznake,
 * a oznaka se doda kad je adresa poznata (Next 16, Partial Prefetching).
 */

/** /nova je probni dizajn s vlastitim menijem i footerom, pa se stari ne prikazuju. */
function isNova(pathname: string | null) {
  return pathname === "/nova" || !!pathname?.startsWith("/nova/");
}

export function LiveHeader({ account }: { account: ReactNode }) {
  const pathname = usePathname();
  if (isNova(pathname)) return null;
  return <Header pathname={pathname} account={account} />;
}

export function LiveMobileNav() {
  const pathname = usePathname();
  if (isNova(pathname)) return null;
  return <MobileNav pathname={pathname} />;
}

/** Stari footer na svim stranicama osim /nova. */
export function LiveFooter({ children }: { children: ReactNode }) {
  return isNova(usePathname()) ? null : children;
}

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
export function LiveHeader({ account }: { account: ReactNode }) {
  return <Header pathname={usePathname()} account={account} />;
}

export function LiveMobileNav() {
  return <MobileNav pathname={usePathname()} />;
}

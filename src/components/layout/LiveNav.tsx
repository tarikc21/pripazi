"use client";

import { usePathname } from "next/navigation";
import { Header } from "./Header";
import { MobileNav } from "./MobileNav";

/*
 * Meniji koji znaju trenutnu adresu (za označavanje aktivnog linka).
 * U layoutu su unutar <Suspense>: statički dio stranice prikazuje meni bez oznake,
 * a oznaka se doda kad je adresa poznata (Next 16, Partial Prefetching).
 */
export function LiveHeader() {
  return <Header pathname={usePathname()} />;
}

export function LiveMobileNav() {
  return <MobileNav pathname={usePathname()} />;
}

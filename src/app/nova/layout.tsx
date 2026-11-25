import type { Viewport } from "next";
import type { ReactNode } from "react";
import { Atkinson_Hyperlegible } from "next/font/google";
import { t } from "@/i18n";
import { NovaNav } from "@/components/nova/NovaNav";
import { NovaFooter } from "@/components/nova/NovaFooter";

/*
 * Probni dizajn početne (/nova). Font i boje važe samo ovdje:
 * font je CSS varijabla na omotaču, a tokeni `--nv-*` su u globals.css pod klasom .nova.
 * Stari meni i footer se za ovu adresu ne prikazuju (LiveNav.tsx).
 */
/** Par „Accessibility First" iz skilla: Atkinson Hyperlegible (Braille Institute), 400 i 700, s našim slovima (latin-ext). */
const atkinson = Atkinson_Hyperlegible({
  variable: "--font-atkinson",
  weight: ["400", "700"],
  subsets: ["latin", "latin-ext"],
});

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function NovaLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`${atkinson.variable} nova`}>
      {/* Skriven iznad ekrana dok ne dobije fokus tastaturom */}
      <a
        href="#sadrzaj"
        className="fixed top-3 left-3 z-50 -translate-y-[calc(100%+1.5rem)] rounded-[10px] bg-nv-primary-strong px-5 py-3 text-base font-bold text-white transition-transform focus:translate-y-0 focus:shadow-nv-lift"
      >
        {t.nova.skip}
      </a>
      <NovaNav />
      <div id="sadrzaj" tabIndex={-1} className="scroll-mt-24">
        {children}
      </div>
      <NovaFooter />
    </div>
  );
}

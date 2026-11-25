import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { t } from "@/i18n";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileNav } from "@/components/layout/MobileNav";
import { LiveFooter, LiveHeader, LiveMobileNav } from "@/components/layout/LiveNav";
import { AccountMenu, LoginLink } from "@/components/layout/Account";
import { siteUrl } from "@/lib/site";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: t.meta.title,
    template: `%s | ${t.meta.siteName}`,
  },
  description: t.meta.description,
  openGraph: {
    type: "website",
    locale: "bs_BA",
    siteName: t.meta.siteName,
    title: t.meta.title,
    description: t.meta.description,
  },
};

export const viewport: Viewport = {
  themeColor: "#0f2e23", // = --primary-deep (meta tag ne može čitati CSS varijable)
};

/** Dugme „Prijava" u statičkom dijelu; ime prijavljenog korisnika stiže kad se pročitaju kolačići. */
const account = (
  <Suspense fallback={<LoginLink />}>
    <AccountMenu />
  </Suspense>
);

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="bs" data-scroll-behavior="smooth" className={`${jakarta.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <Suspense fallback={<Header pathname={null} account={account} />}>
          <LiveHeader account={account} />
        </Suspense>
        <main className="flex-1">{children}</main>
        {/* /nova (probni dizajn) ima vlastiti footer; ostale stranice dobijaju stari */}
        <Suspense fallback={<Footer />}>
          <LiveFooter>
            <Footer />
          </LiveFooter>
        </Suspense>
        <Suspense fallback={<MobileNav pathname={null} />}>
          <LiveMobileNav />
        </Suspense>
      </body>
    </html>
  );
}

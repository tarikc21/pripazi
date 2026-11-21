import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Privatne stranice (samo za prijavljene) ne trebaju u pretrazi
      disallow: ["/racun", "/poruke", "/admin", "/prijava", "/registracija", "/oglas/novi"],
    },
    sitemap: new URL("/sitemap.xml", siteUrl).toString(),
  };
}

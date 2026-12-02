import type { Metadata } from "next";
import "@fontsource-variable/instrument-sans";
import "@fontsource/ibm-plex-mono/400.css";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Reveal } from "@/components/Reveal";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.nameInline}: ${site.tagline}`, template: `%s · ${site.nameInline}` },
  description: site.description,
  openGraph: { siteName: site.nameInline, type: "website" },
  twitter: { card: "summary_large_image", site: "@fossnoobs" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] btn bg-yellow text-black">
          Skip to content
        </a>
        <Header />
        <main id="main" className="animate-fadein">{children}</main>
        <Footer />
        <Reveal />
      </body>
    </html>
  );
}

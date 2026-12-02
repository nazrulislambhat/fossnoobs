import type { Metadata } from "next";
import "@fontsource-variable/newsreader";
import "@fontsource-variable/fustat";
import "@fontsource-variable/geist-mono";
import "./globals.css";
import { AnnouncementBar, Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Reveal } from "@/components/Reveal";
import { site } from "@/lib/site";
import { getAllPosts } from "@/lib/posts";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.nameInline}: ${site.tagline}`, template: `%s · ${site.nameInline}` },
  description: site.description,
  openGraph: { siteName: site.nameInline, type: "website" },
  twitter: { card: "summary_large_image", site: "@fossnoobs" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const latest = getAllPosts()[0];
  return (
    <html lang="en">
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <a href="#main" className="btn-primary sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60]">
          Skip to content
        </a>
        {latest && (
          <AnnouncementBar
            href={`/posts/${latest.slug}/`}
            text={`New test: ${latest.title}.`}
          />
        )}
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <Reveal />
      </body>
    </html>
  );
}

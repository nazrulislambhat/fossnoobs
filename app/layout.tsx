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
  openGraph: { siteName: site.nameInline, type: "website", images: [{ url: "/og-default.jpg", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", site: "@fossnoobs", images: ["/og-default.jpg"] },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-touch-icon.png",
    other: [{ rel: "mask-icon", url: "/safari-pinned-tab.svg", color: "#200B00" }],
  },
  manifest: "/site.webmanifest",
};

export const viewport = { themeColor: "#F1EFEB" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const latest = (await getAllPosts())[0];
  return (
    <html lang="en">
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <a href="#main" className="btn-primary sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60]">
          Skip to content
        </a>
        <div className="frame">
        {latest && (
          <AnnouncementBar
            href={`/posts/${latest.slug}/`}
            text={`New: ${latest.title}${/[.?!]$/.test(latest.title) ? "" : "."}`}
          />
        )}
        <Header />
        <main id="main" className="flex-1">{children}</main>
        <Footer />
        </div>
        <Reveal />
      </body>
    </html>
  );
}

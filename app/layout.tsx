import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/inter';
import '@fontsource-variable/newsreader';
import '@fontsource-variable/inter-tight';
import '@fontsource-variable/geist-mono';
import './globals.css';
import { AnnouncementBar, Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Reveal } from '@/components/Reveal';
import { themeScript } from '@/components/ui/ThemeToggle';
import { site } from '@/lib/site';
import { getAllPosts } from '@/lib/posts';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.nameInline}: ${site.tagline}`,
    template: `%s · ${site.nameInline}`,
  },
  description: site.description,
  alternates: {
    types: {
      'application/rss+xml': [
        { url: '/feed.xml', title: `${site.nameInline} RSS` },
      ],
    },
  },
  openGraph: {
    siteName: site.nameInline,
    type: 'website',
    images: [{ url: '/og-default.jpg', width: 2400, height: 1260 }],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@fossnoobs',
    images: ['/og-default.jpg'],
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '16x16 32x32 48x48' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-touch-icon.png',
    other: [
      { rel: 'mask-icon', url: '/safari-pinned-tab.svg', color: '#0A0A0A' },
    ],
  },
  manifest: '/site.webmanifest',
  other: { 'google-adsense-account': 'ca-pub-1959520750256343' },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FFFFFF' },
    { media: '(prefers-color-scheme: dark)', color: '#0A0A0A' },
  ],
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const allPosts = await getAllPosts();
  // The announcement bar never promotes a sponsored post.
  const latest = allPosts.find((p) => p.partnership?.type !== "sponsored");
  const activeSections = [...new Set(allPosts.map((p) => p.section))];
  return (
    <html lang="en-GB" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1959520750256343"
          crossOrigin="anonymous"
        />
      </head>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="btn-primary sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60]"
        >
          Skip to content
        </a>
        {latest && (
          <AnnouncementBar
            href={`/posts/${latest.slug}/`}
            text={latest.title}
          />
        )}
        <Header sections={activeSections} />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer sections={activeSections} />
        <Reveal />
      </body>
    </html>
  );
}

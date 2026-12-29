import Link from 'next/link';
import { ArrowRight, RssIcon, socialLinks } from './Icons';
import { categories, site } from '@/lib/site';

const publication: [string, string][] = [
  ['All articles', '/articles/'],
  ['About', '/about/'],
  ['How we test', '/how-we-test/'],
  ['Editorial policy', '/editorial-policy/'],
  ['Contact', '/contact/'],
];

const legal: [string, string][] = [
  ['Privacy', '/privacy/'],
  ['Terms', '/terms/'],
  ['Cookies', '/cookies/'],
  ['Disclosure', '/disclosure/'],
  ['Accessibility', '/accessibility/'],
];

function Column({
  title,
  links,
}: {
  title: string;
  links: [string, string][];
}) {
  return (
    <nav aria-label={title}>
      <p className="label text-white/60">{title}</p>
      <ul className="mt-4 grid gap-1">
        {links.map(([l, h]) => (
          <li key={h}>
            <Link
              href={h}
              className="inline-flex min-h-10 items-center text-body font-medium text-white transition-colors duration-150 hover:text-orange"
            >
              {l}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Footer({ sections }: { sections?: string[] } = {}) {
  const cats = sections ? categories.filter((c) => sections.includes(c.slug)) : categories;
  const year = new Date().getFullYear();
  return (
    <footer className="mt-16 bg-inverse text-inverse-fg md:mt-24">
      <div className="site-frame border-b-2 border-white/15 pt-12 pb-8 md:pt-16">
        <Link href="/" aria-label={`${site.nameInline} home`} className="block font-display text-[clamp(3.5rem,14vw,13rem)] font-extrabold leading-[0.82] tracking-[-0.055em] text-white hover:text-white">
          foss<span className="text-orange">noobs</span>
        </Link>
      </div>
      <div className="site-frame grid gap-12 py-12 md:py-16 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,2fr)] lg:gap-16">
        <div className="grid content-start gap-6">
          <p className="max-w-[38ch] text-lead font-medium text-white">
            {site.description}
          </p>
          <ul className="flex flex-wrap gap-2">
            {socialLinks.map(({ key, label, Icon }) => (
              <li key={key}>
                <a
                  href={site.social[key]}
                  target="_blank"
                  rel="me noopener"
                  aria-label={`FossNoobs on ${label}`}
                  className="inline-flex h-11 w-11 items-center justify-center border-2 border-white/30 text-white transition-colors duration-150 hover:border-orange hover:bg-orange hover:text-ink"
                >
                  <Icon className="h-4 w-4" />
                </a>
              </li>
            ))}
            <li>
              <a
                href="/feed.xml"
                aria-label="RSS feed"
                className="inline-flex h-11 w-11 items-center justify-center border-2 border-white/30 text-white transition-colors duration-150 hover:border-orange hover:bg-orange hover:text-ink"
              >
                <RssIcon />
              </a>
            </li>
          </ul>
          <Link
            href="/category/start-here/"
            className="btn-primary group justify-self-start border-orange"
          >
            New to Linux? Start here{' '}
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
          <Column
            title="Sections"
            links={cats.map((c) => [c.label, `/category/${c.slug}/`])}
          />
          <Column title="Publication" links={publication} />
          <Column title="Legal" links={legal} />
        </div>
      </div>
      <div className="border-t-2 border-white/15">
        <div className="site-frame flex flex-col gap-3 py-6 text-caption text-white/70 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {site.nameInline}. An independent Linux publication from{' '}
            {site.country}.
          </p>
          <p className="font-mono">
            <span className="text-orange">$</span> uptime: since 2026 ·{' '}
            <a href="#main" className="text-white/75 hover:text-orange">
              back to top ↑
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}

import Link from "next/link";
import { Wordmark } from "./Header";
import { ArrowRight, ArrowUpRight, socialLinks } from "./Icons";
import { categories, site } from "@/lib/site";

const about: [string, string][] = [
  ["About", "/about/"],
  ["How we test", "/how-we-test/"],
  ["Editorial policy", "/editorial-policy/"],
  ["Contact", "/contact/"],
  ["Advertise", "/advertise/"],
  ["Partnerships", "/partnerships/"],
];

const legal: [string, string][] = [
  ["Privacy", "/privacy/"],
  ["Terms", "/terms/"],
  ["Cookies", "/cookies/"],
  ["Disclosure", "/disclosure/"],
  ["Accessibility", "/accessibility/"],
];

function Column({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <nav aria-label={title}>
      <p className="label text-label-sm text-lime-text">{title}</p>
      <ul className="mt-5 space-y-3 text-small">{children}</ul>
    </nav>
  );
}

const linkCls = "text-white/70 transition-colors hover:text-orange";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden bg-coffee text-white">
      {/* Top: brand and follow buttons. */}
      <div className="site-frame grid gap-8 border-b border-white/15 py-12 md:py-14 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <div>
          <Link href="/" aria-label={`${site.nameInline} home`} className="inline-block"><Wordmark dark className="h-10" /></Link>
          <p className="heading mt-6 max-w-[26ch] text-h2">Linux for everyone, explained without the jargon.</p>
        </div>
        <ul className="flex flex-wrap gap-3">
          {socialLinks.map(({ key, label, Icon }) => (
            <li key={key}>
              <a href={site.social[key]} target="_blank" rel="me noopener" className="btn-on-dark">
                <Icon className="h-4 w-4" />
                {label}
                <ArrowUpRight className="h-3 w-3 opacity-60" />
              </a>
            </li>
          ))}
        </ul>
      </div>

      {/* Links. */}
      <div className="site-frame grid grid-cols-2 gap-10 py-12 md:grid-cols-4 md:py-14">
        <div className="col-span-2 md:col-span-1">
          <p className="max-w-[34ch] text-small text-white/70">{site.description}</p>
          <Link href="/category/start-here/" className="group mt-5 inline-flex items-center gap-2 text-small font-semibold text-orange hover:text-white">
            New to Linux? Start here <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
        <Column title="Sections">
          {categories.map((c) => (
            <li key={c.slug}><Link className={linkCls} href={`/category/${c.slug}/`}>{c.label}</Link></li>
          ))}
        </Column>
        <Column title="FossNoobs">
          {about.map(([l, h]) => (
            <li key={h}><Link className={linkCls} href={h}>{l}</Link></li>
          ))}
        </Column>
        <Column title="Legal">
          {legal.map(([l, h]) => (
            <li key={h}><Link className={linkCls} href={h}>{l}</Link></li>
          ))}
        </Column>
      </div>

      {/* Bottom bar. */}
      <div className="site-frame">
        <div className="flex flex-col gap-3 border-t border-white/15 py-6 text-label-sm text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <span>© {year} {site.nameInline}. An independent Linux publication from {site.country}.</span>
          <a href="#main" className="inline-flex items-center gap-1.5 font-semibold text-white/80 hover:text-orange">
            Back to top <span aria-hidden="true">↑</span>
          </a>
        </div>
      </div>

      {/* Oversized wordmark, cropped by the bottom edge. Decorative. */}
      <div aria-hidden="true" className="pointer-events-none select-none px-5 md:px-9 lg:px-[72px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo-dark.svg" alt="" className="-mb-[3%] block w-full opacity-[0.07]" />
      </div>
    </footer>
  );
}

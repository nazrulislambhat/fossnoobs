import Link from "next/link";
import { Wordmark } from "./Header";
import { ArrowRight, RssIcon, socialLinks } from "./Icons";
import { categories, site } from "@/lib/site";

const publication: [string, string][] = [
  ["All articles", "/articles/"],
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

function Column({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <nav aria-label={title}>
      <p className="label text-white/50">{title}</p>
      <ul className="mt-4 grid gap-1">
        {links.map(([l, h]) => (
          <li key={h}>
            <Link href={h} className="inline-flex min-h-9 items-center text-small text-white/75 transition-[color,transform] duration-250 ease-out hover:translate-x-1 hover:text-orange">{l}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-20 bg-inverse text-inverse-fg md:mt-28">
      {/* Tagline marquee (pauses on hover; static under reduced motion). */}
      <div aria-hidden="true" className="marquee-wrap overflow-hidden border-b border-white/10 py-6 md:py-8">
        <div className="marquee">
          {[0, 1].map((k) => (
            <p key={k} className="flex shrink-0 items-center gap-8 pr-8 font-display text-h1 font-semibold tracking-[-0.02em] whitespace-nowrap md:gap-12 md:pr-12">
              {["Everyone starts as a noob.", "Linux news", "Tested guides", "Distro reviews", "Open-source apps", "From your first install to the kernel"].map((t, i) => (
                <span key={i} className="flex items-center gap-8 md:gap-12">
                  <span className={i % 2 ? "text-transparent [-webkit-text-stroke:1.5px_rgb(241_239_235/0.55)]" : "text-paper"}>{t}</span>
                  <span className="inline-block h-3 w-3 rotate-45 rounded-[3px] bg-orange" />
                </span>
              ))}
            </p>
          ))}
        </div>
      </div>
      <div className="site-frame grid gap-12 py-12 md:py-16 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,2fr)] lg:gap-16">
        <div className="grid content-start gap-6">
          <Link href="/" aria-label={`${site.nameInline} home`} className="justify-self-start rounded-control"><Wordmark dark className="h-9" /></Link>
          <p className="max-w-[38ch] text-small text-white/70">{site.description}</p>
          <ul className="flex flex-wrap gap-2">
            {socialLinks.map(({ key, label, Icon }) => (
              <li key={key}>
                <a href={site.social[key]} target="_blank" rel="me noopener" aria-label={`FossNoobs on ${label}`} className="inline-flex h-10 w-10 items-center justify-center rounded-control border border-white/20 bg-white/5 text-white/80 transition-[color,border-color,transform,background-color] duration-250 ease-out hover:-translate-y-1 hover:border-orange hover:bg-orange hover:text-coffee">
                  <Icon className="h-4 w-4" />
                </a>
              </li>
            ))}
            <li>
              <a href="/feed.xml" aria-label="RSS feed" className="inline-flex h-10 w-10 items-center justify-center rounded-control border border-white/20 bg-white/5 text-white/80 transition-[color,border-color,transform,background-color] duration-250 ease-out hover:-translate-y-1 hover:border-orange hover:bg-orange hover:text-coffee">
                <RssIcon />
              </a>
            </li>
          </ul>
          <Link href="/category/start-here/" className="group inline-flex min-h-11 items-center gap-2 justify-self-start text-small font-semibold text-orange hover:text-white">
            New to Linux? Start here <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
          <Column title="Sections" links={categories.map((c) => [c.label, `/category/${c.slug}/`])} />
          <Column title="Publication" links={publication} />
          <Column title="Legal" links={legal} />
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="site-frame flex flex-col gap-3 py-6 text-caption text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {site.nameInline}. An independent Linux publication from {site.country}.</p>
          <p className="font-mono">
            <span className="text-orange">$</span> uptime: daily since 2026 · <a href="#main" className="text-white/75 hover:text-orange">back to top ↑</a>
          </p>
        </div>
      </div>
    </footer>
  );
}

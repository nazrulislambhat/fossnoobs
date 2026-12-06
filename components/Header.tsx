"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { categories, site } from "@/lib/site";
import { ArrowRight, CloseIcon, MenuIcon, socialLinks } from "./Icons";

/** The FossNoobs logo: penguin F + FOSSNOOBS wordmark (vector, from the brand kit). */
export function Wordmark({ dark = false, className = "h-8" }: { dark?: boolean; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={dark ? "/logo-dark.svg" : "/logo-light.svg"} alt={site.nameInline} className={`block w-auto ${className}`} />
  );
}

/** Lime strip above the header: newest post. */
export function AnnouncementBar({ href, text }: { href: string; text: string }) {
  return (
    <div className="bg-lime">
      <Link href={href} className="site-frame group flex items-center justify-center gap-3 py-2 text-label-sm sm:text-small">
        <span className="bg-coffee px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.08em] text-lime">New</span>
        <span className="truncate font-medium text-ink">{text}</span>
        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-ink transition-transform group-hover:translate-x-0.5" />
      </Link>
    </div>
  );
}

const pages = [
  { href: "/about/", label: "About" },
  { href: "/how-we-test/", label: "How we test" },
  { href: "/contact/", label: "Contact" },
];

export function Header() {
  const [menu, setMenu] = useState(false);
  const pathname = usePathname();
  const active = (slug: string) => pathname?.startsWith(`/category/${slug}`);

  useEffect(() => setMenu(false), [pathname]);
  useEffect(() => {
    document.documentElement.style.overflow = menu ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menu]);

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="site-frame flex h-[72px] items-center gap-8">
        <Link href="/" aria-label={`${site.nameInline} home`} className="shrink-0">
          <Wordmark className="h-8 md:h-9" />
        </Link>

        <nav aria-label="Sections" className="hidden h-full flex-1 xl:block">
          <ul className="flex h-full items-center gap-1">
            {categories.map((c) => (
              <li key={c.slug} className="h-full">
                <Link
                  href={`/category/${c.slug}/`}
                  aria-current={active(c.slug) ? "page" : undefined}
                  className="relative flex h-full items-center px-3 text-small font-medium text-ink/80 transition-colors hover:text-ink after:absolute after:inset-x-3 after:bottom-0 after:h-[2px] after:scale-x-0 after:bg-orange after:transition-transform hover:after:scale-x-100 aria-[current=page]:text-ink aria-[current=page]:after:scale-x-100"
                >
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <ul className="hidden items-center gap-1 md:flex">
            {socialLinks.map(({ key, label, Icon }) => (
              <li key={key}>
                <a href={site.social[key]} target="_blank" rel="me noopener" aria-label={`FossNoobs on ${label}`} className="flex h-9 w-9 items-center justify-center text-ink/70 transition-colors hover:bg-paper hover:text-orange-deep">
                  <Icon className="h-4 w-4" />
                </a>
              </li>
            ))}
          </ul>
          <span aria-hidden="true" className="mx-2 hidden h-6 w-px bg-line md:block" />
          <Link href="/category/start-here/" className="btn-primary hidden py-2.5 sm:inline-flex">
            Start here
          </Link>
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center border border-line text-ink transition-colors hover:border-orange-deep hover:text-orange-deep xl:hidden"
            aria-expanded={menu}
            aria-controls="mobile-menu"
            aria-label={menu ? "Close menu" : "Open menu"}
            onClick={() => setMenu((m) => !m)}
          >
            {menu ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {menu && (
        <div id="mobile-menu" className="animate-rise absolute inset-x-0 top-full h-[calc(100dvh-72px)] overflow-y-auto border-t border-line bg-white xl:hidden">
          <div className="site-frame py-6">
            <nav aria-label="Sections">
              <p className="label text-label-sm text-ink-muted">Sections</p>
              <ul className="mt-2">
                {categories.map((c) => (
                  <li key={c.slug} className="border-b border-line">
                    <Link href={`/category/${c.slug}/`} aria-current={active(c.slug) ? "page" : undefined} className="group flex items-center justify-between py-4 aria-[current=page]:text-orange-deep">
                      <span>
                        <span className="heading block text-h3">{c.label}</span>
                        <span className="mt-0.5 line-clamp-1 block text-small text-ink-muted">{c.blurb}</span>
                      </span>
                      <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-small font-medium">
              {pages.map((p) => (
                <li key={p.href}><Link href={p.href} className="hover:text-orange-deep">{p.label}</Link></li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/category/start-here/" className="btn-primary">Start here</Link>
              {socialLinks.map(({ key, label, Icon }) => (
                <a key={key} href={site.social[key]} target="_blank" rel="me noopener" aria-label={`FossNoobs on ${label}`} className="flex h-11 w-11 items-center justify-center border border-line hover:border-orange-deep hover:text-orange-deep">
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

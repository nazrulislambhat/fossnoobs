"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { categories, site } from "@/lib/site";
import { ArrowRight, ChevronDown, CloseIcon, MenuIcon, RssIcon, socialLinks } from "./Icons";
import { SearchDialog } from "./ui/Search";
import { ThemeToggle } from "./ui/ThemeToggle";

/** Logo: dark wordmark on light theme, light wordmark on dark theme. */
export function Wordmark({ className = "h-8", invert = false, dark }: { className?: string; invert?: boolean; dark?: boolean }) {
  if (dark || invert) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src="/logo-dark.svg" alt={site.nameInline} className={`block w-auto ${className}`} />;
  }
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo-light.svg" alt={site.nameInline} className={`block w-auto dark:hidden ${className}`} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo-dark.svg" alt={site.nameInline} className={`hidden w-auto dark:block ${className}`} />
    </>
  );
}

/** Slim bar above the header: the newest post. */
export function AnnouncementBar({ href, text }: { href: string; text: string }) {
  return (
    <div className="bg-lime text-ink">
      <Link href={href} className="site-frame group flex min-h-10 items-center justify-center gap-3 py-2 text-caption sm:text-small">
        <span className="relative inline-flex items-center gap-1.5 rounded-full bg-coffee px-2 py-0.5 font-mono text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-lime"><span aria-hidden="true" className="relative flex h-1.5 w-1.5"><span className="absolute inset-0 animate-ping rounded-full bg-lime opacity-75" /><span className="relative h-1.5 w-1.5 rounded-full bg-lime" /></span>New</span>
        <span className="truncate font-medium">{text}</span>
        <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5" />
      </Link>
    </div>
  );
}

const pages = [
  { href: "/articles/", label: "All articles", blurb: "Everything, newest first" },
  { href: "/about/", label: "About", blurb: "Who we are and how we work" },
  { href: "/how-we-test/", label: "How we test", blurb: "Clean systems, public logs" },
  { href: "/editorial-policy/", label: "Editorial policy", blurb: "Sources, corrections, AI use" },
  { href: "/contact/", label: "Contact", blurb: "Tips, corrections, partnerships" },
];

/** "More" dropdown: click or keyboard; closes on Escape, outside click or focus leaving. */
function MoreMenu() {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        root.current?.querySelector("button")?.focus();
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={root} className="relative" onBlur={(e) => !root.current?.contains(e.relatedTarget as Node) && setOpen(false)}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="more-menu"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex h-10 items-center gap-1 rounded-control px-3 text-small font-medium text-fg-muted transition-colors duration-150 hover:bg-surface-2 hover:text-fg aria-expanded:bg-surface-2 aria-expanded:text-fg"
      >
        More <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-250 ${open ? "rotate-180" : ""}`} />
      </button>
      <div
        id="more-menu"
        className={`absolute right-0 top-full z-50 mt-2 w-72 origin-top-right rounded-card border border-border bg-surface p-2 shadow-lg transition-[opacity,transform,visibility] duration-150 ease-out ${
          open ? "visible translate-y-0 scale-100 opacity-100" : "invisible -translate-y-1 scale-[0.98] opacity-0"
        }`}
      >
        <ul>
          {pages.map((p) => (
            <li key={p.href}>
              <Link href={p.href} className="grid gap-0.5 rounded-control px-3 py-2.5 transition-colors duration-150 hover:bg-surface-2">
                <span className="text-small font-semibold text-fg">{p.label}</span>
                <span className="text-caption text-fg-muted">{p.blurb}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-1 flex items-center gap-1 border-t border-border px-1 pt-2">
          <a href="/feed.xml" className="icon-btn h-9 w-9" aria-label="RSS feed"><RssIcon /></a>
          {socialLinks.map(({ key, label, Icon }) => (
            <a key={key} href={site.social[key]} target="_blank" rel="me noopener" className="icon-btn h-9 w-9" aria-label={`FossNoobs on ${label}`}>
              <Icon className="h-4 w-4" />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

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
    <header className="site-header sticky top-0 z-40 border-b border-border bg-bg/90 backdrop-blur-md supports-[backdrop-filter]:bg-bg/75">
      <div className="header-row site-frame flex h-16 items-center gap-6 md:h-18">
        <Link href="/" aria-label={`${site.nameInline} home`} className="shrink-0 rounded-control">
          <Wordmark className="h-7 md:h-8" />
        </Link>

        <nav aria-label="Sections" className="hidden xl:block">
          <ul className="flex items-center gap-1">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/category/${c.slug}/`}
                  aria-current={active(c.slug) ? "page" : undefined}
                  className="relative inline-flex h-10 items-center rounded-control px-3 text-small font-medium text-fg-muted transition-colors duration-150 hover:bg-surface-2 hover:text-fg aria-[current=page]:text-fg after:absolute after:inset-x-3 after:bottom-1 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-accent after:transition-transform after:duration-250 hover:after:scale-x-100 aria-[current=page]:after:scale-x-100"
                >
                  {c.label}
                </Link>
              </li>
            ))}
            <li><MoreMenu /></li>
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <SearchDialog />
          <ThemeToggle />
          <Link href="/category/start-here/" className="btn-primary hidden min-h-10 sm:inline-flex">Start here</Link>
          <button
            type="button"
            className="icon-btn border-border xl:hidden"
            aria-expanded={menu}
            aria-controls="mobile-menu"
            aria-label={menu ? "Close menu" : "Open menu"}
            onClick={() => setMenu((m) => !m)}
          >
            <span className="relative h-5 w-5">
              <MenuIcon className={`absolute inset-0 transition-all duration-250 ${menu ? "rotate-90 opacity-0" : "opacity-100"}`} />
              <CloseIcon className={`absolute inset-0 transition-all duration-250 ${menu ? "opacity-100" : "-rotate-90 opacity-0"}`} />
            </span>
          </button>
        </div>
      </div>

      {/* Mobile menu: always in the DOM so it can animate; inert (no focus, hidden from AT) when closed. */}
      <div
        id="mobile-menu"
        inert={!menu}
        className={`absolute inset-x-0 top-full h-[calc(100dvh-4rem)] overflow-y-auto border-t border-border bg-bg transition-[opacity,transform,visibility] duration-250 ease-out md:h-[calc(100dvh-4.5rem)] xl:hidden ${
          menu ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0"
        }`}
      >
        <div className="site-frame grid gap-8 py-6">
          <nav aria-label="Sections">
            <p className="label text-fg-muted">Sections</p>
            <ul className="mt-2">
              {categories.map((c, i) => (
                <li
                  key={c.slug}
                  className={`border-b border-border transition-[opacity,transform] duration-450 ease-out ${menu ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"}`}
                  style={{ transitionDelay: menu ? `${60 + i * 35}ms` : "0ms" }}
                >
                  <Link href={`/category/${c.slug}/`} aria-current={active(c.slug) ? "page" : undefined} className="group flex min-h-16 items-center justify-between gap-4 py-3 aria-[current=page]:text-link">
                    <span className="grid gap-0.5">
                      <span className="heading text-h3">{c.label}</span>
                      <span className="line-clamp-1 text-small text-fg-muted">{c.blurb}</span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-fg-muted transition-transform duration-150 group-hover:translate-x-1" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-1 text-small font-medium">
            {pages.map((p) => (
              <li key={p.href}><Link href={p.href} className="inline-flex min-h-11 items-center hover:text-link">{p.label}</Link></li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/category/start-here/" className="btn-primary">Start here</Link>
            <a href="/feed.xml" className="btn-secondary w-11 px-0" aria-label="RSS feed"><RssIcon /></a>
            {socialLinks.map(({ key, label, Icon }) => (
              <a key={key} href={site.social[key]} target="_blank" rel="me noopener" className="btn-secondary w-11 px-0" aria-label={`FossNoobs on ${label}`}>
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}

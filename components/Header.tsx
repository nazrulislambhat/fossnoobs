"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { categories, site } from "@/lib/site";

/** The FossNoobs logo: penguin F + FOSSNOOBS wordmark (vector, from the brand kit). */
export function Wordmark({ dark = false, className = "h-8" }: { dark?: boolean; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={dark ? "/logo-dark.svg" : "/logo-light.svg"} alt={site.nameInline} className={`block w-auto ${className}`} />
  );
}

export function AnnouncementBar({ href, text }: { href: string; text: string }) {
  return (
    <div className="bg-lime">
      <p className="site-frame py-2.5 text-center font-mono text-label-sm uppercase text-ink">
        {text}{" "}
        <Link href={href} className="underline underline-offset-2 hover:text-orange-deep">
          Read it
        </Link>
      </p>
    </div>
  );
}

const formats = categories.filter((c) => c.kind === "format");
const topics = categories.filter((c) => c.kind === "topic");

function Dropdown({ label, items, extra }: { label: string; items: typeof categories; extra?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLLIElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("click", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);
  return (
    <li ref={ref} className="relative">
      <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="inline-flex items-center gap-1.5 py-2 text-small font-medium hover:text-orange-deep">
        {label}
        <svg aria-hidden="true" width="10" height="6" viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="1.5" className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`}>
          <path d="M1 1l4 4 4-4" />
        </svg>
      </button>
      {open && (
        <ul className="absolute left-1/2 top-full z-50 mt-3 w-64 -translate-x-1/2 animate-rise border border-line bg-white p-2">
          {items.map((c) => (
            <li key={c.slug}>
              <Link href={`/category/${c.slug}/`} onClick={() => setOpen(false)} className="block px-3 py-2.5 text-small hover:bg-paper hover:text-orange-deep">
                {c.label}
              </Link>
            </li>
          ))}
          {extra}
        </ul>
      )}
    </li>
  );
}

export function Header() {
  const [menu, setMenu] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <div className="site-frame flex h-[68px] items-center justify-between gap-6">
        <Link href="/" aria-label={`${site.nameInline} home`}>
          <Wordmark className="h-9 md:h-10" />
        </Link>
        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-10">
            <Dropdown label="Formats" items={formats} />
            <Dropdown label="Topics" items={topics} />
            <li>
              <Link href="/how-we-test/" className="py-2 text-small font-medium hover:text-orange-deep">How we test</Link>
            </li>
            <li>
              <Link href="/about/" className="py-2 text-small font-medium hover:text-orange-deep">About</Link>
            </li>
          </ul>
        </nav>
        <div className="flex items-center gap-3">
          <a href="#follow" className="btn-primary hidden sm:inline-flex">Follow</a>
          <button type="button" className="btn-outline md:hidden" aria-expanded={menu} aria-controls="mobile-menu" onClick={() => setMenu((m) => !m)}>
            {menu ? "Close" : "Menu"}
          </button>
        </div>
      </div>
      {menu && (
        <nav id="mobile-menu" aria-label="Main" className="animate-rise border-t border-line bg-white md:hidden">
          <div className="site-frame grid gap-6 py-6">
            {[["Formats", formats], ["Topics", topics]].map(([t, list]) => (
              <div key={t as string}>
                <p className="label text-ink-muted">{t as string}</p>
                <ul className="mt-2">
                  {(list as typeof categories).map((c) => (
                    <li key={c.slug}><Link onClick={() => setMenu(false)} href={`/category/${c.slug}/`} className="block py-2 font-serif text-h3">{c.label}</Link></li>
                  ))}
                </ul>
              </div>
            ))}
            <Link onClick={() => setMenu(false)} href="/how-we-test/" className="font-serif text-h3">How we test</Link>
            <Link onClick={() => setMenu(false)} href="/about/" className="font-serif text-h3">About</Link>
            <Link onClick={() => setMenu(false)} href="/contact/" className="font-serif text-h3">Contact</Link>
            <a onClick={() => setMenu(false)} href="#follow" className="btn-primary">Follow</a>
          </div>
        </nav>
      )}
    </header>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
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

export function Header() {
  const [menu, setMenu] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-white">
      <div className="site-frame flex h-[68px] items-center justify-between gap-6">
        <Link href="/" aria-label={`${site.nameInline} home`}>
          <Wordmark className="h-9 md:h-10" />
        </Link>
        <nav aria-label="Sections" className="hidden lg:block">
          <ul className="flex items-center gap-8">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/category/${c.slug}/`} className="py-2 text-small font-medium hover:text-orange-deep">{c.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-3">
          <a href="#follow" className="btn-primary hidden sm:inline-flex">Follow</a>
          <button type="button" className="btn-outline lg:hidden" aria-expanded={menu} aria-controls="mobile-menu" onClick={() => setMenu((m) => !m)}>
            {menu ? "Close" : "Menu"}
          </button>
        </div>
      </div>
      {menu && (
        <nav id="mobile-menu" aria-label="Sections" className="animate-rise border-t border-line bg-white lg:hidden">
          <div className="site-frame grid gap-2 py-6">
            {categories.map((c) => (
              <Link key={c.slug} onClick={() => setMenu(false)} href={`/category/${c.slug}/`} className="block py-2 font-serif text-h3">{c.label}</Link>
            ))}
            <Link onClick={() => setMenu(false)} href="/about/" className="block py-2 font-serif text-h3">About</Link>
            <a onClick={() => setMenu(false)} href="#follow" className="btn-primary mt-4">Follow</a>
          </div>
        </nav>
      )}
    </header>
  );
}

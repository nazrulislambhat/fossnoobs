"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { categories, pillStyles, site } from "@/lib/site";

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-baseline font-semibold tracking-heading ${className}`}>
      {site.name}
      <span aria-hidden="true" className="ml-1 inline-block h-[0.7em] w-[0.45em] translate-y-[0.05em] bg-orange" />
    </span>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur">
      <div className="site-frame grid h-[50px] grid-cols-[1fr_auto_1fr] items-center pt-2">
        <div>
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-expanded={open}
            aria-controls="site-menu"
            className="inline-flex h-9 items-center gap-2 rounded-md border-[1.5px] border-black px-3 text-pill font-semibold uppercase transition-colors duration-300 hover:bg-black hover:text-white"
          >
            <svg aria-hidden="true" width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M0 2h16M0 10h16" />
            </svg>
            Menu
          </button>
        </div>
        <Link href="/" className="text-[1.375rem] sm:text-[1.625rem]" aria-label={`${site.nameInline} home`}>
          <Wordmark />
        </Link>
        <div className="flex justify-end">
          <a href="#follow" className="btn bg-yellow text-black border-[1.5px] border-black">
            Follow
          </a>
        </div>
      </div>

      <nav aria-label="Categories" className="site-frame">
        <ul className="flex gap-2 overflow-x-auto py-3 [scrollbar-width:none] sm:justify-center">
          {categories.map((c) => (
            <li key={c.slug}>
              <Link href={`/category/${c.slug}/`} className={`pill ${pillStyles[c.color]}`}>
                {c.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {open && (
        <div id="site-menu" role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-50 animate-fadein bg-black text-white">
          <div className="site-frame flex h-[58px] items-center justify-between">
            <span className="text-[1.375rem] text-yellow">
              <Wordmark />
            </span>
            <button
              ref={closeRef}
              type="button"
              onClick={() => setOpen(false)}
              className="btn border-[1.5px] border-white text-white hover:bg-white hover:text-black"
            >
              Close
            </button>
          </div>
          <div className="site-frame grid gap-12 pt-10 md:grid-cols-2">
            <div>
              <p className="pill mb-4 border-[1.5px] border-white">Formats</p>
              <ul className="space-y-3">
                {categories.filter((c) => c.kind === "format").map((c) => (
                  <li key={c.slug}>
                    <Link href={`/category/${c.slug}/`} onClick={() => setOpen(false)} className="text-h3 hover:text-yellow">
                      {c.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="pill mb-4 border-[1.5px] border-white">Topics</p>
              <ul className="space-y-3">
                {categories.filter((c) => c.kind === "topic").map((c) => (
                  <li key={c.slug}>
                    <Link href={`/category/${c.slug}/`} onClick={() => setOpen(false)} className="text-h3 hover:text-yellow">
                      {c.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/how-we-test/" onClick={() => setOpen(false)} className="text-h3 hover:text-yellow">
                    How we test
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "@/components/Icons";

export type SectionTile = {
  slug: string;
  label: string;
  blurb: string;
  count: number;
  image?: string;
  imageAlt?: string;
};

const fallbacks = ["bg-peach", "bg-lime", "bg-white", "bg-orange", "bg-paper"];

/** Boxed horizontal carousel of the six sections, with prev/next buttons (scroll-snap underneath). */
export function SectionStrip({ tiles }: { tiles: SectionTile[] }) {
  const track = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft <= 2, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 });
  }, []);

  useEffect(() => {
    update();
    const el = track.current;
    el?.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el?.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update]);

  const step = (dir: 1 | -1) => {
    const el = track.current;
    const card = el?.querySelector("li");
    if (!el || !card) return;
    el.scrollBy({ left: dir * (card.getBoundingClientRect().width + 20), behavior: "smooth" });
  };

  return (
    <section aria-labelledby="sections-title" className="panel p-5 md:p-6">
      <div className="flex items-center justify-between gap-4">
        <h2 id="sections-title" className="section-title">Browse by section</h2>
        <div className="flex gap-2">
          <button type="button" onClick={() => step(-1)} disabled={edge.start} aria-label="Previous sections" className="flex h-9 w-9 items-center justify-center border border-line bg-white text-ink transition-colors hover:border-orange-deep hover:text-orange-deep disabled:opacity-35 disabled:hover:border-line disabled:hover:text-ink">
            <ArrowLeft />
          </button>
          <button type="button" onClick={() => step(1)} disabled={edge.end} aria-label="Next sections" className="flex h-9 w-9 items-center justify-center border border-line bg-white text-ink transition-colors hover:border-orange-deep hover:text-orange-deep disabled:opacity-35 disabled:hover:border-line disabled:hover:text-ink">
            <ArrowRight />
          </button>
        </div>
      </div>
      <ul ref={track} className="mt-5 grid auto-cols-[78%] grid-flow-col gap-5 overflow-x-auto overscroll-x-contain scroll-smooth pb-1 [scrollbar-width:none] snap-x snap-mandatory sm:auto-cols-[calc((100%-20px)/2)] md:auto-cols-[calc((100%-40px)/3)] lg:auto-cols-[calc((100%-80px)/5)] [&::-webkit-scrollbar]:hidden">
        {tiles.map((t, i) => (
          <li key={t.slug} className="group relative snap-start">
            <div className="aspect-[16/10] overflow-hidden border border-line">
              {t.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={t.image} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
              ) : (
                <div className={`flex h-full w-full items-center justify-center ${fallbacks[i % fallbacks.length]}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/logo-symbol.svg" alt="" className="h-1/2 w-auto" />
                </div>
              )}
            </div>
            <p className="meta mt-3">
              {t.count ? `${t.count} post${t.count > 1 ? "s" : ""}` : "Coming soon"}
            </p>
            <h3 className="heading mt-1.5 text-h4">
              <Link href={`/category/${t.slug}/`} className="title-link after:absolute after:inset-0">{t.label}</Link>
            </h3>
            <p className="mt-1 line-clamp-2 text-small text-ink-muted">{t.blurb}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

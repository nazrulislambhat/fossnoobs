"use client";

import { useEffect, useState } from "react";
import { ChevronDown } from "@/components/Icons";
import type { TocItem } from "@/lib/toc";

/** Contents list with scroll-spy. Desktop: sticky list. Mobile: collapsible <details>. */
export function TableOfContents({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState<string | null>(items[0]?.id ?? null);

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => !!e);
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-96px 0px -65% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [items]);

  if (items.length < 2) return null;

  const list = (
    <ol className="grid gap-0.5 border-l border-border">
      {items.map((i) => (
        <li key={i.id}>
          <a
            href={`#${i.id}`}
            aria-current={active === i.id ? "location" : undefined}
            className={`-ml-px block border-l-2 py-1.5 text-small leading-snug transition-colors duration-150 ${i.depth === 3 ? "pl-7" : "pl-4"} ${
              active === i.id ? "border-accent font-medium text-fg" : "border-transparent text-fg-muted hover:border-border-strong hover:text-fg"
            }`}
          >
            {i.text}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <>
      <nav aria-label="On this page" className="hidden lg:block">
        <p className="label mb-3 text-fg-muted">On this page</p>
        {list}
      </nav>
      <details className="group rounded-card border border-border bg-surface lg:hidden">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between px-4 text-small font-semibold [&::-webkit-details-marker]:hidden">
          On this page
          <ChevronDown className="h-4 w-4 transition-transform duration-250 group-open:rotate-180" />
        </summary>
        <nav aria-label="On this page" className="px-4 pb-4">{list}</nav>
      </details>
    </>
  );
}

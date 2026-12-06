"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CloseIcon, SearchIcon } from "@/components/Icons";
import { categoryBySlug } from "@/lib/site";
import { formatDate } from "@/lib/format";
import { RowSkeleton } from "./Skeleton";

export type SearchItem = {
  slug: string;
  title: string;
  deck: string;
  section: string;
  level?: string;
  date: string;
  tags: string[];
  image?: string;
};

/* The index is a static file built with the site (app/search-index.json/route.ts). */
let cache: Promise<SearchItem[]> | null = null;
export function loadIndex() {
  cache ??= fetch("/search-index.json").then((r) => (r.ok ? r.json() : [])).catch(() => []);
  return cache;
}

export function searchPosts(items: SearchItem[], q: string): SearchItem[] {
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return items
    .map((p) => {
      const title = p.title.toLowerCase();
      const hay = [p.title, p.deck, categoryBySlug(p.section)?.label ?? "", ...p.tags].join(" ").toLowerCase();
      if (!terms.every((t) => hay.includes(t))) return null;
      const score = terms.reduce((s, t) => s + (title.includes(t) ? 3 : 1), 0);
      return { p, score };
    })
    .filter((x): x is { p: SearchItem; score: number } => !!x)
    .sort((a, b) => b.score - a.score || (a.p.date < b.p.date ? 1 : -1))
    .map((x) => x.p);
}

export function useSearchIndex(enabled: boolean) {
  const [items, setItems] = useState<SearchItem[] | null>(null);
  useEffect(() => {
    if (enabled && !items) loadIndex().then(setItems);
  }, [enabled, items]);
  return items;
}

/** Result row shared by the dialog and the search page. */
export function ResultRow({ item, active = false, onPick }: { item: SearchItem; active?: boolean; onPick?: () => void }) {
  return (
    <Link
      href={`/posts/${item.slug}/`}
      onClick={onPick}
      className={`grid grid-cols-[minmax(0,1fr)_5.5rem] items-center gap-4 rounded-control p-3 transition-colors duration-150 ${active ? "bg-surface-2" : "hover:bg-surface-2"}`}
    >
      <span className="grid gap-1">
        <span className="label text-fg-muted">{categoryBySlug(item.section)?.label} · {formatDate(item.date)}</span>
        <span className="heading text-h4 text-fg">{item.title}</span>
        <span className="line-clamp-1 text-caption text-fg-muted">{item.deck}</span>
      </span>
      <span className="aspect-[4/3] overflow-hidden rounded-control bg-surface-2">
        {item.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.image.replace(/\.jpe?g$/, "-640.webp")} onError={(e) => ((e.currentTarget as HTMLImageElement).src = item.image!)} alt="" loading="lazy" className="h-full w-full object-cover" />
        )}
      </span>
    </Link>
  );
}

/** Header search button + dialog. Opens with the button, "/" or Ctrl/⌘+K. */
export function SearchDialog() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const items = useSearchIndex(open);
  const results = useMemo(() => (items ? searchPosts(items, q).slice(0, 8) : []), [items, q]);

  const show = useCallback(() => setOpen(true), []);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = /input|textarea|select/i.test((e.target as HTMLElement)?.tagName) || (e.target as HTMLElement)?.isContentEditable;
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      requestAnimationFrame(() => input.current?.focus());
    } else if (!open && d.open) d.close();
  }, [open]);

  useEffect(() => setActive(0), [q]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") { e.preventDefault(); close(); return; }
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, Math.max(results.length - 1, 0))); }
    if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    if (e.key === "Enter") {
      e.preventDefault();
      if (results[active]) { router.push(`/posts/${results[active].slug}/`); close(); }
      else if (q.trim()) { router.push(`/search/?q=${encodeURIComponent(q.trim())}`); close(); }
    }
  };

  return (
    <>
      <button type="button" onClick={show} className="group inline-flex h-10 items-center gap-2 rounded-control border border-border bg-surface px-3 text-small text-fg-muted transition-colors duration-150 hover:border-border-strong hover:text-fg" aria-label="Search articles">
        <SearchIcon className="h-4 w-4" />
        <span className="hidden lg:inline">Search</span>
        <kbd className="ml-4 hidden rounded-badge border border-border px-1.5 font-mono text-label text-fg-muted lg:inline">/</kbd>
      </button>

      <dialog
        ref={dialog}
        onClose={close}
        onClick={(e) => e.target === dialog.current && close()}
        aria-label="Search FossNoobs"
        className="m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-0 backdrop:bg-coffee/45 backdrop:backdrop-blur-[2px] open:animate-fade sm:mx-auto sm:mt-[10vh] sm:h-auto sm:max-w-2xl"
      >
        <div className="flex h-full flex-col overflow-hidden bg-surface shadow-lg sm:h-auto sm:max-h-[70vh] sm:rounded-card sm:border sm:border-border">
          <div className="flex items-center gap-3 border-b border-border px-4">
            <SearchIcon className="h-5 w-5 shrink-0 text-fg-muted" />
            <input
              ref={input}
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Search guides, news, distros…"
              aria-label="Search"
              aria-controls="search-results"
              aria-activedescendant={results[active] ? `sr-${results[active].slug}` : undefined}
              className="h-14 w-full bg-transparent text-body text-fg outline-none placeholder:text-fg-muted"
            />
            <button type="button" onClick={close} className="icon-btn shrink-0" aria-label="Close search"><CloseIcon /></button>
          </div>
          <div id="search-results" className="min-h-0 flex-1 overflow-y-auto p-2" aria-live="polite">
            {!items ? (
              <div className="grid gap-1 p-1"><RowSkeleton /><RowSkeleton /><RowSkeleton /></div>
            ) : !q.trim() ? (
              <p className="p-4 text-small text-fg-muted">Type to search {items.length} articles. Use ↑ ↓ and Enter.</p>
            ) : results.length ? (
              <ul role="listbox" aria-label="Results">
                {results.map((r, i) => (
                  <li key={r.slug} id={`sr-${r.slug}`} role="option" aria-selected={i === active} onMouseEnter={() => setActive(i)}>
                    <ResultRow item={r} active={i === active} onPick={close} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="p-4 text-small text-fg-muted">No articles match “{q}”.</p>
            )}
          </div>
          <div className="hidden items-center justify-between border-t border-border px-4 py-2.5 text-caption text-fg-muted sm:flex">
            <span><kbd className="font-mono">Esc</kbd> to close</span>
            {q.trim() && <Link href={`/search/?q=${encodeURIComponent(q.trim())}`} onClick={close} className="font-semibold text-link hover:text-link-hover">See all results →</Link>}
          </div>
        </div>
      </dialog>
    </>
  );
}

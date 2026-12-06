"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { SearchIcon } from "@/components/Icons";
import { ResultRow, searchPosts, useSearchIndex } from "@/components/ui/Search";
import { RowSkeleton } from "@/components/ui/Skeleton";

/** Full search page: ?q= in the URL, results from the static index, skeletons while it loads. */
export function SearchPage() {
  const params = useSearchParams();
  const router = useRouter();
  const [q, setQ] = useState(params.get("q") ?? "");
  const items = useSearchIndex(true);
  const results = useMemo(() => (items ? searchPosts(items, q) : []), [items, q]);

  // Keep the URL in step with the box (replace, so Back leaves the page).
  useEffect(() => {
    const t = setTimeout(() => router.replace(q.trim() ? `/search/?q=${encodeURIComponent(q.trim())}` : "/search/", { scroll: false }), 250);
    return () => clearTimeout(t);
  }, [q, router]);

  return (
    <div className="mt-8 max-w-[48rem]">
      <p className="label text-fg-muted"><span className="text-accent">$</span> grep -ri</p>
      <h1 className="heading mt-3 text-display">Search</h1>
      <label className="mt-8 flex items-center gap-3 rounded-card border border-border bg-surface px-4 focus-within:border-focus">
        <SearchIcon className="h-5 w-5 shrink-0 text-fg-muted" />
        <span className="sr-only">Search articles</span>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} autoFocus placeholder="Search guides, news, distros…" className="h-14 w-full bg-transparent text-body outline-none placeholder:text-fg-muted" />
      </label>
      <div className="mt-6" aria-live="polite">
        {!items ? (
          <div className="grid gap-2"><RowSkeleton /><RowSkeleton /><RowSkeleton /></div>
        ) : !q.trim() ? (
          <p className="text-fg-muted">Search {items.length} articles by title, topic or tag.</p>
        ) : results.length ? (
          <>
            <p className="meta mb-3">{results.length} result{results.length === 1 ? "" : "s"} for “{q.trim()}”</p>
            <ul className="grid gap-1 rounded-card border border-border bg-surface p-2">
              {results.map((r) => <li key={r.slug}><ResultRow item={r} /></li>)}
            </ul>
          </>
        ) : (
          <p className="rounded-card border border-dashed border-border-strong p-6 text-fg-muted">No articles match “{q.trim()}”. Try a distro name, an app or a word like “install”.</p>
        )}
      </div>
    </div>
  );
}

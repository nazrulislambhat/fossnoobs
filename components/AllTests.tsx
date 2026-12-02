"use client";

import { useMemo, useState } from "react";
import { PostCard } from "./PostCard";
import type { PostMeta } from "@/lib/format";

/** Search field plus the 3-column grid of all tests. */
export function AllTests({ posts }: { posts: PostMeta[] }) {
  const [q, setQ] = useState("");
  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return posts;
    return posts.filter((p) => [p.title, p.deck, p.format, ...p.topics].join(" ").toLowerCase().includes(term));
  }, [q, posts]);
  return (
    <div>
      <label className="flex max-w-md items-center gap-3 border border-control-line bg-white px-4 py-3 focus-within:border-orange-deep">
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="7" cy="7" r="5.5" />
          <path d="M11 11l4 4" />
        </svg>
        <span className="sr-only">Search tests</span>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tests" className="w-full bg-transparent outline-none placeholder:text-ink-muted" />
      </label>
      <p className="sr-only" aria-live="polite">{shown.length} tests shown</p>
      {shown.length ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((p) => (
            <PostCard key={p.slug} post={p} />
          ))}
        </div>
      ) : (
        <p className="mt-8 border border-line bg-white p-6">No tests match “{q}”.</p>
      )}
    </div>
  );
}

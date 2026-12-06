"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PostCard } from "@/components/PostCard";
import { ArrowUpRight, SearchIcon, socialLinks } from "@/components/Icons";
import type { PostMeta } from "@/lib/format";

type Section = { slug: string; label: string; count: number };

/** "All articles": sticky sidebar (intro, search, sections, follow) beside a 3-column grid filtered by the search. */
export function Archive({ posts, sections, social }: { posts: PostMeta[]; sections: Section[]; social: Record<string, string> }) {
  const [q, setQ] = useState("");
  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return posts;
    return posts.filter((p) => [p.title, p.deck, p.section, ...p.tags].join(" ").toLowerCase().includes(term));
  }, [q, posts]);

  return (
    <section id="archive" aria-labelledby="archive-title" className="grid gap-10 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-12">
      <aside className="lg:sticky lg:top-28 lg:self-start lg:border-r lg:border-line lg:pr-10">
        <h2 id="archive-title" className="section-title">All articles</h2>
        <p className="mt-3 text-small text-ink-muted">Every FossNoobs post, newest first. News, guides, distro reviews and apps, each marked by level.</p>

        <label className="mt-6 block">
          <span className="label text-label-sm text-ink-muted">Search articles</span>
          <span className="mt-2 flex items-center gap-2 border border-line bg-white px-3 py-2.5 focus-within:border-orange-deep">
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="w-full bg-transparent text-small outline-none placeholder:text-ink-muted" />
            <SearchIcon className="h-4 w-4 shrink-0 text-ink-muted" />
          </span>
        </label>

        <nav aria-label="Sections" className="mt-8">
          <p className="label text-label-sm text-ink-muted">Sections</p>
          <ul className="mt-2">
            {sections.map((s) => (
              <li key={s.slug} className="border-b border-line">
                <Link href={`/category/${s.slug}/`} className="group flex items-center justify-between py-2.5 text-small font-medium hover:text-orange-deep">
                  <span>{s.label} <span className="text-ink-muted">({s.count})</span></span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-8 flex items-center gap-3">
          <p className="text-small font-semibold">Follow us</p>
          <ul className="flex gap-1.5">
            {socialLinks.map(({ key, label, Icon }) => (
              <li key={key}>
                <a href={social[key]} target="_blank" rel="me noopener" aria-label={`FossNoobs on ${label}`} className="flex h-8 w-8 items-center justify-center border border-line bg-white hover:border-orange-deep hover:text-orange-deep">
                  <Icon className="h-3.5 w-3.5" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <div>
        <p className="sr-only" aria-live="polite">{shown.length} articles shown</p>
        {shown.length ? (
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
            {shown.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        ) : (
          <p className="panel p-6">No articles match “{q}”.</p>
        )}
      </div>
    </section>
  );
}

import { ArticleCard } from "./ArticleCard";
import { Breadcrumbs, Pagination } from "./Navigation";
import type { PostMeta } from "@/lib/format";
import { srcSetFor } from "@/lib/images";
import { Cover, Media } from "./Cover";

export const PAGE_SIZE = 12;

export function pageCount(total: number) {
  return Math.max(1, Math.ceil(total / PAGE_SIZE));
}

/** Archive page: breadcrumbs, header, card grid, pagination. Used by /articles and sections. */
export function Listing({
  title,
  path,
  description,
  crumbs,
  posts,
  page,
  hrefFor,
  empty = "Nothing here yet. The first posts in this section are on the way.",
  banner,
}: {
  title: string;
  path: string;
  description?: string;
  crumbs: { label: string; href?: string }[];
  posts: PostMeta[];
  page: number;
  hrefFor: (n: number) => string;
  empty?: string;
  /** Wide decorative banner above the header (sections use their section art). */
  banner?: string;
}) {
  const pages = pageCount(posts.length);
  const shown = posts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  return (
    <div className="site-frame pt-6 md:pt-10">
      <Breadcrumbs items={crumbs} />
      {banner && (
        <Media ratio="aspect-[16/7] md:aspect-[21/6]" className="mt-6 shadow-lg">
          <Cover src={banner} srcSet={srcSetFor(banner)} priority zoom={false} sizes="(min-width: 1440px) 1296px, 100vw" />
        </Media>
      )}
      <header className="mt-8 grid min-w-0 max-w-[48rem] grid-cols-1 gap-3 border-b border-border pb-8">
        <p className="label text-fg-muted"><span className="text-accent">~/</span>{path}</p>
        <h1 className="heading text-display">{title}</h1>
        {description && <p className="text-lead text-fg-muted">{description}</p>}
        <p className="meta">{posts.length} article{posts.length === 1 ? "" : "s"}{pages > 1 ? ` · page ${page} of ${pages}` : ""}</p>
      </header>
      {shown.length ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {shown.map((p, i) => (
            <ArticleCard key={p.slug} post={p} priority={i < 3} />
          ))}
        </div>
      ) : (
        <p className="mt-10 rounded-card border border-dashed border-border-strong p-8 text-fg-muted">{empty}</p>
      )}
      <Pagination page={page} pages={pages} hrefFor={hrefFor} />
    </div>
  );
}

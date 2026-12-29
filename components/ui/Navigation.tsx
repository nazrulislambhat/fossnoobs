import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight } from "@/components/Icons";

/** Section heading with a mono path eyebrow (~/news), optional description and action link. */
export function SectionHeader({
  id,
  title,
  path,
  description,
  href,
  action = "View all",
  as: As = "h2",
}: {
  id?: string;
  title: string;
  path?: string;
  description?: string;
  href?: string;
  action?: string;
  as?: "h1" | "h2";
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b-2 border-fg pb-4">
      <div className="grid gap-1.5">
        {path && <p className="label text-fg-muted">{path.replace(/-/g, " ")}</p>}
        <As id={id} className="heading text-h1">{title}</As>
        {description && <p className="max-w-[60ch] text-small text-fg-muted">{description}</p>}
      </div>
      {href && (
        <Link href={href} className="group label inline-flex min-h-11 items-center gap-1.5 text-fg underline decoration-2 underline-offset-4 hover:text-accent">
          {action}
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}

/** Breadcrumbs, styled like a path. The last item is the current page. */
export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  const all = [{ label: "Home", href: "/" }, ...items];
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1.5 text-caption text-fg-muted">
        {all.map((it, i) => (
          <li key={i} className="inline-flex min-w-0 max-w-full items-center gap-1.5">
            {i > 0 && <ChevronRight className="h-3 w-3 shrink-0 opacity-60" />}
            {it.href && i < all.length - 1 ? (
              <Link href={it.href} className="rounded-badge hover:text-link">{it.label}</Link>
            ) : (
              <span aria-current="page" className="truncate font-medium text-fg">{it.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Pagination. `hrefFor(1)` is the first page; pages from 2 use `hrefFor(n)`. */
export function Pagination({ page, pages, hrefFor }: { page: number; pages: number; hrefFor: (n: number) => string }) {
  if (pages <= 1) return null;
  const nums = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 1);
  const item = "inline-flex h-11 min-w-11 items-center justify-center rounded-control border px-3 text-small font-semibold transition-colors duration-150";
  return (
    <nav aria-label="Pagination" className="mt-12 flex items-center justify-between gap-4 border-t-2 border-fg pt-6">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} rel="prev" className="btn-secondary"><ArrowLeft className="h-4 w-4" /> Newer</Link>
      ) : (
        <span className="btn-secondary" aria-disabled="true"><ArrowLeft className="h-4 w-4" /> Newer</span>
      )}
      <ol className="hidden items-center gap-2 sm:flex">
        {nums.map((n, i) => (
          <li key={n} className="flex items-center gap-2">
            {i > 0 && n - nums[i - 1] > 1 && <span aria-hidden="true" className="text-fg-muted">…</span>}
            {n === page ? (
              <span aria-current="page" className={`${item} border-2 border-fg bg-fg text-bg`}>{n}</span>
            ) : (
              <Link href={hrefFor(n)} className={`${item} border-2 border-fg bg-surface hover:bg-fg hover:text-bg`} aria-label={`Page ${n}`}>{n}</Link>
            )}
          </li>
        ))}
      </ol>
      <p className="text-small text-fg-muted sm:hidden">Page {page} of {pages}</p>
      {page < pages ? (
        <Link href={hrefFor(page + 1)} rel="next" className="btn-secondary">Older <ArrowRight className="h-4 w-4" /></Link>
      ) : (
        <span className="btn-secondary" aria-disabled="true">Older <ArrowRight className="h-4 w-4" /></span>
      )}
    </nav>
  );
}

import Link from "next/link";
import { Thumb } from "./Thumb";
import { CalendarIcon, ClockIcon } from "./Icons";
import { formatDate, levels, type PostMeta } from "@/lib/format";
import { categoryBySlug } from "@/lib/site";

/*
 * Post cards. Borderless editorial cards: image (square corners) with the section tag on it,
 * a meta line, then the title. The whole card is one link (the title's ::after covers it).
 */

export function Meta({ post, date = true, level = false }: { post: PostMeta; date?: boolean; level?: boolean }) {
  const l = level && post.level ? levels[post.level] : null;
  return (
    <p className="meta flex-wrap gap-x-3 gap-y-1">
      {date && (
        <span className="inline-flex items-center gap-1.5">
          <CalendarIcon />
          <time dateTime={post.date}>{formatDate(post.date)}</time>
        </span>
      )}
      {date && <span aria-hidden="true" className="h-3 w-px bg-line" />}
      <span className="inline-flex items-center gap-1.5">
        <ClockIcon />
        {post.readingMinutes} min read
      </span>
      {l && (
        <>
          <span aria-hidden="true" className="h-3 w-px bg-line" />
          <span title={l.blurb}>
            <span aria-hidden="true" className="tracking-[-0.1em] text-orange-deep">{"●".repeat(l.dots)}{"○".repeat(3 - l.dots)}</span> {l.label}
          </span>
        </>
      )}
    </p>
  );
}

function SectionTag({ slug, className = "" }: { slug: string; className?: string }) {
  const cat = categoryBySlug(slug);
  if (!cat) return null;
  return <span className={`tag bg-peach text-ink ${className}`}>{cat.label}</span>;
}

function Title({ post, as: As = "h3", className }: { post: PostMeta; as?: "h2" | "h3"; className: string }) {
  return (
    <As className={`heading ${className}`}>
      <Link href={`/posts/${post.slug}/`} className="title-link after:absolute after:inset-0">
        {post.title}
      </Link>
    </As>
  );
}

/** Image box with the section tag on it. `portrait` uses the 4:5 render (falls back to the cover). */
function Media({ post, ratio, portrait = false, priority = false, tag = true, size }: { post: PostMeta; ratio: string; portrait?: boolean; priority?: boolean; tag?: boolean; size?: "card" | "large" | "small" }) {
  const src = portrait ? post.portrait : undefined;
  return (
    <div className={`relative overflow-hidden bg-white ${ratio}`}>
      <div className="h-full w-full transition-transform duration-500 ease-[var(--ease-move)] group-hover:scale-[1.03]">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={post.imageAlt ?? ""} loading={priority ? "eager" : "lazy"} decoding="async" className="h-full w-full object-cover" />
        ) : (
          <Thumb post={post} size={size} priority={priority} />
        )}
      </div>
      {/* Covers carry their own section chip; only label the drawn fallbacks. */}
      {tag && !post.image && <SectionTag slug={post.section} className="absolute left-3 top-3" />}
    </div>
  );
}

/** Grid card: cover, meta, title. Used in archives, category pages and related posts. */
export function PostCard({ post }: { post: PostMeta }) {
  return (
    <article className="group relative flex flex-col gap-4" data-reveal>
      <Media post={post} ratio="aspect-[16/9]" />
      <div className="flex flex-col gap-2.5">
        <Meta post={post} level />
        <Title post={post} className="text-h3 line-clamp-3" />
      </div>
    </article>
  );
}

/** Carousel card: compact cover, section · reading time, short title. */
export function StripCard({ post }: { post: PostMeta }) {
  return (
    <article className="group relative flex flex-col gap-3">
      <Media post={post} ratio="aspect-[16/9]" tag={false} size="small" />
      <p className="meta">
        <span className="text-ink">{categoryBySlug(post.section)?.label}</span>
        <span aria-hidden="true" className="h-3 w-px bg-line" />
        <ClockIcon />
        {post.readingMinutes} min read
      </p>
      <Title post={post} className="text-h4 line-clamp-2" />
    </article>
  );
}

/** Tall centre feature: portrait render, big title, deck. */
export function FeatureCard({ post, tall = true }: { post: PostMeta; tall?: boolean }) {
  return (
    <article className="group relative flex h-full flex-col gap-4" data-reveal>
      <Media post={post} ratio={tall && post.portrait ? "aspect-[4/5]" : "aspect-[16/9]"} portrait={tall} priority size="large" />
      <div className="flex flex-col gap-3">
        <Meta post={post} level />
        <Title post={post} as="h2" className="text-h2 line-clamp-3" />
        {post.deck && <p className="line-clamp-3 text-ink-muted">{post.deck}</p>}
      </div>
    </article>
  );
}

/** Medium card: cover on top, meta, title. */
export function MediumCard({ post }: { post: PostMeta }) {
  return (
    <article className="group relative flex flex-col gap-4" data-reveal>
      <Media post={post} ratio="aspect-[16/10]" />
      <div className="flex flex-col gap-2.5">
        <Meta post={post} />
        <Title post={post} className="text-h3 line-clamp-2" />
      </div>
    </article>
  );
}

/** Small portrait card for the two-up row under the medium card. */
export function SmallCard({ post }: { post: PostMeta }) {
  return (
    <article className="group relative flex flex-col gap-3" data-reveal>
      <Media post={post} ratio="aspect-[4/5]" portrait size="small" />
      <div className="flex flex-col gap-2">
        <Meta post={post} date={false} />
        <Title post={post} className="text-h4 line-clamp-3" />
      </div>
    </article>
  );
}

/** List row: meta and title on the left, small portrait thumbnail on the right. */
export function ListItem({ post }: { post: PostMeta }) {
  return (
    <article className="group relative grid grid-cols-[minmax(0,1fr)_76px] items-center gap-4 py-4 first:pt-0 last:pb-0" data-reveal>
      <div className="flex flex-col gap-2">
        <Meta post={post} date={false} />
        <Title post={post} className="text-h4 line-clamp-3" />
      </div>
      <Media post={post} ratio="aspect-[4/5]" portrait tag={false} size="small" />
    </article>
  );
}

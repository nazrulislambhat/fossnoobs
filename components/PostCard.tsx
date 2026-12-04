import Link from "next/link";
import { CategoryTag, LevelTag } from "./Pill";
import { Thumb } from "./Thumb";
import { formatDate, type PostMeta } from "@/lib/format";

function Meta({ post }: { post: PostMeta }) {
  return (
    <p className="font-mono text-label-sm uppercase text-ink-muted">
      <time dateTime={post.date}>{formatDate(post.date)}</time> · {post.readingMinutes} min
    </p>
  );
}

function Title({ post, className }: { post: PostMeta; className: string }) {
  return (
    <h3 className={`font-serif font-normal ${className}`}>
      <Link href={`/posts/${post.slug}/`} className="title-link after:absolute after:inset-0">
        {post.title}
      </Link>
    </h3>
  );
}

/** Grid card: image on top, meta, serif title, tag and arrow. */
export function PostCard({ post }: { post: PostMeta }) {
  return (
    <article className="card flex flex-col" data-reveal>
      <div className="aspect-[16/10] overflow-hidden border-b border-line">
        <Thumb post={post} />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5 md:p-6">
        <Meta post={post} />
        <Title post={post} className="text-h3 line-clamp-2" />
        <div className="mt-auto flex items-center justify-between gap-3 pt-2">
          <div className="flex flex-wrap gap-2">
            <CategoryTag slug={post.section} />
            <LevelTag level={post.level} />
          </div>
          <span aria-hidden="true" className="card-arrow text-h3">→</span>
        </div>
      </div>
    </article>
  );
}

/** Featured: large image, big serif title. */
export function FeaturedCard({ post }: { post: PostMeta }) {
  return (
    <article className="card flex flex-col" data-reveal>
      <div className="aspect-[16/10] overflow-hidden border-b border-line">
        <Thumb post={post} size="large" priority />
      </div>
      <div className="flex flex-1 flex-col gap-4 p-5 md:p-6">
        <Meta post={post} />
        <Title post={post} className="text-h2 md:text-[2rem]" />
        {post.deck && <p className="max-w-[60ch] text-ink-muted">{post.deck}</p>}
        <div className="mt-auto flex items-center justify-between gap-3 pt-2">
          <div className="flex flex-wrap gap-2">
            <CategoryTag slug={post.section} />
            <LevelTag level={post.level} />
          </div>
          <span aria-hidden="true" className="card-arrow text-h3">→</span>
        </div>
      </div>
    </article>
  );
}

/** Side card: image left, title right. */
export function SideCard({ post }: { post: PostMeta }) {
  return (
    <article className="card grid sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]" data-reveal>
      <div className="aspect-[16/10] overflow-hidden border-b border-line sm:border-b-0 sm:border-r">
        <Thumb post={post} size="small" />
      </div>
      <div className="flex flex-col gap-3 p-5 md:p-6">
        <Title post={post} className="text-h3 line-clamp-3" />
        <Meta post={post} />
        <div><CategoryTag slug={post.section} /></div>
      </div>
    </article>
  );
}

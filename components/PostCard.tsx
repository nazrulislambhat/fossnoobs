import Link from "next/link";
import { CategoryPill } from "./Pill";
import { Thumb } from "./Thumb";
import { formatDate, type PostMeta } from "@/lib/posts";

/**
 * "responsive": a compact row on mobile, a stacked card from sm up.
 * "stack": always stacked (carousels).
 */
export function PostCard({ post, layout = "responsive" }: { post: PostMeta; layout?: "responsive" | "stack" }) {
  const stackOnly = layout === "stack";
  const wrap = stackOnly ? "flex flex-col gap-3" : "grid grid-cols-[96px_1fr] gap-4 sm:flex sm:flex-col sm:gap-3";
  const frame = stackOnly ? "aspect-[4/3]" : "aspect-square sm:aspect-[4/3]";
  return (
    <article className={`group relative ${wrap}`} data-reveal>
      <div className={`zoom-frame ${frame}`}>
        <Thumb post={post}  />
      </div>
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap gap-1.5">
          <CategoryPill slug={post.format} linked={false} />
        </div>
        <h3 className="text-h4">
          <Link href={`/posts/${post.slug}/`} className="after:absolute after:inset-0 hover:underline">
            {post.title}
          </Link>
        </h3>
        <p className="text-small text-grey">
          {post.readingMinutes} min read · <time dateTime={post.date}>{formatDate(post.date)}</time>
        </p>
      </div>
    </article>
  );
}

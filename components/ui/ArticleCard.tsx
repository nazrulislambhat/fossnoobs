import Link from "next/link";
import type { PostMeta } from "@/lib/format";
import { Cover, Media } from "./Cover";
import { CategoryBadge, LevelBadge } from "./Badge";
import { ArticleMeta } from "./ArticleMeta";
import { PartnerLabel, PartnerTab } from "./PartnerTab";

/*
 * Article cards. One component, five variants, all on the same tokens:
 *   default    image on top, badges, headline, excerpt, meta (grids)
 *   feature    large lead story: big image, display headline, deck
 *   horizontal small image left, text right (lists, sidebars)
 *   compact    numbered, text only (popular / picks)
 *   minimal    headline and meta only (dense lists)
 * The headline link covers the whole card (::after), so badges sit above it (z-10).
 * Sponsored and guest posts carry a corner tab on the thumbnail, or an inline label when there is none.
 */

type Variant = "default" | "feature" | "horizontal" | "compact" | "minimal";

function Headline({ post, as: As = "h3", className }: { post: PostMeta; as?: "h2" | "h3"; className: string }) {
  return (
    <As className={`heading text-balance ${className}`}>
      <Link href={`/posts/${post.slug}/`} className="title-link after:absolute after:inset-0 after:content-['']">
        {post.title}
      </Link>
    </As>
  );
}

export function ArticleCard({
  post,
  variant = "default",
  index,
  priority = false,
  excerpt = true,
  headingLevel = "h3",
  sizes,
}: {
  post: PostMeta;
  variant?: Variant;
  index?: number;
  priority?: boolean;
  excerpt?: boolean;
  headingLevel?: "h2" | "h3";
  sizes?: string;
}) {
  if (variant === "feature") {
    return (
      <article className="group relative grid gap-6" data-reveal>
        <Media ratio="aspect-[16/9]">
          <Cover src={post.image} srcSet={post.imageSet} priority={priority} sizes={sizes ?? "(min-width: 1024px) 60vw, 100vw"} />
          <PartnerTab post={post} size="lg" />
        </Media>
        <div className="grid gap-4">
          <div className="flex flex-wrap gap-2">
            <CategoryBadge slug={post.section} linked />
            <LevelBadge level={post.level} />
          </div>
          <Headline post={post} as={headingLevel} className="text-display" />
          {excerpt && post.deck && <p className="max-w-[62ch] text-lead text-fg-muted">{post.deck}</p>}
          <ArticleMeta post={post} author />
        </div>
      </article>
    );
  }

  if (variant === "horizontal") {
    return (
      <article className="group relative grid grid-cols-[minmax(0,1fr)_6rem] items-start gap-4 sm:grid-cols-[minmax(0,1fr)_9rem] lg:grid-cols-[minmax(0,1fr)_5.5rem] xl:grid-cols-[minmax(0,1fr)_8rem]" data-reveal>
        <div className="grid gap-2">
          <CategoryBadge slug={post.section} className="justify-self-start" />
          <Headline post={post} as={headingLevel} className="text-h4 tracking-[-0.025em]" />
          <ArticleMeta post={post} />
        </div>
        <Media ratio="aspect-[4/3]">
          <Cover src={post.image} srcSet={post.imageSet} sizes="160px" />
          <PartnerTab post={post} size="sm" />
        </Media>
      </article>
    );
  }

  if (variant === "compact") {
    return (
      <article className="group relative grid grid-cols-[2.5rem_minmax(0,1fr)] gap-3" data-reveal>
        <span aria-hidden="true" className="font-display text-h2 leading-none font-extrabold tracking-[-0.04em] text-accent">{String(index ?? 1).padStart(2, "0")}</span>
        <div className="grid gap-1.5">
          <PartnerLabel post={post} size="sm" className="justify-self-start" />
          <Headline post={post} as={headingLevel} className="text-h4" />
          <ArticleMeta post={post} />
        </div>
      </article>
    );
  }

  if (variant === "minimal") {
    return (
      <article className="group relative grid gap-1.5" data-reveal>
        <PartnerLabel post={post} size="sm" className="justify-self-start" />
        <Headline post={post} as={headingLevel} className="text-h4" />
        <ArticleMeta post={post} />
      </article>
    );
  }

  return (
    <article className="group relative flex flex-col gap-4" data-reveal>
      <Media ratio="aspect-[16/9]">
        <Cover src={post.image} srcSet={post.imageSet} priority={priority} sizes={sizes ?? "(min-width: 1280px) 400px, (min-width: 640px) 50vw, 100vw"} />
        <PartnerTab post={post} />
      </Media>
      <div className="flex flex-1 flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          <CategoryBadge slug={post.section} linked />
          <LevelBadge level={post.level} />
        </div>
        <Headline post={post} as={headingLevel} className="text-h3" />
        {excerpt && post.deck && <p className="line-clamp-3 text-small text-fg-muted">{post.deck}</p>}
        <ArticleMeta post={post} className="mt-auto pt-1" />
      </div>
    </article>
  );
}

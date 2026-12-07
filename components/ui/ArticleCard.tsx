import Link from "next/link";
import type { PostMeta } from "@/lib/format";
import { Cover, Media } from "./Cover";
import { CategoryBadge, LevelBadge } from "./Badge";
import { ArticleMeta } from "./ArticleMeta";
import { ArrowRight } from "@/components/Icons";

/*
 * Article cards. One component, five variants, all on the same tokens:
 *   default    elevated card: image flush on top, badges, headline, excerpt, meta (grids)
 *   feature    lead story: 3D stacked image frame, display headline, deck
 *   horizontal small image right, text left (lists, sidebars)
 *   compact    numbered, text only (popular / picks)
 *   minimal    headline and meta only (dense lists)
 * The headline link covers the whole card (::after), so badges sit above it (z-10).
 * data-tilt + .tilt/.spotlight give the 3D hover (see components/Interactions.tsx).
 */

type Variant = "default" | "feature" | "horizontal" | "compact" | "minimal";

function Headline({ post, as: As = "h3", className }: { post: PostMeta; as?: "h2" | "h3"; className: string }) {
  return (
    <As className={`heading text-balance ${className}`}>
      <Link href={`/posts/${post.slug}/`} className="title-link after:absolute after:inset-0 after:z-[2] after:content-['']">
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
      <article className="group relative grid gap-8" data-reveal data-tilt="5">
        <div className="tilt stack3d mr-7 mb-7 sm:mr-10 sm:mb-10">
          <div className="stack-front spotlight overflow-hidden rounded-card">
            <Media ratio="aspect-[16/9]">
              <Cover src={post.image} srcSet={post.imageSet} priority={priority} sizes={sizes ?? "(min-width: 1024px) 60vw, 100vw"} />
            </Media>
          </div>
          <span aria-hidden="true" className="pop-out absolute -top-3 left-5 z-[3] inline-flex items-center gap-1.5 rounded-full bg-coffee px-3 py-1.5 font-mono text-label font-medium uppercase tracking-[0.08em] text-paper shadow-lg ring-1 ring-white/15">
            <span className="h-1.5 w-1.5 rounded-full bg-orange" /> Featured
          </span>
        </div>
        <div className="grid gap-4">
          <div className="relative z-10 flex flex-wrap gap-2">
            <CategoryBadge slug={post.section} linked />
            <LevelBadge level={post.level} />
          </div>
          <Headline post={post} as={headingLevel} className="text-h1" />
          {excerpt && post.deck && <p className="max-w-[62ch] text-lead text-fg-muted">{post.deck}</p>}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <ArticleMeta post={post} author />
            <span aria-hidden="true" className="inline-flex items-center gap-1.5 text-small font-semibold text-link">
              Read the story <ArrowRight className="h-3.5 w-3.5 transition-transform duration-250 group-hover:translate-x-1" />
            </span>
          </div>
        </div>
      </article>
    );
  }

  if (variant === "horizontal") {
    return (
      <article
        className="group relative -mx-3 grid grid-cols-[minmax(0,1fr)_6rem] items-start gap-4 rounded-control p-3 transition-colors duration-250 hover:bg-surface-2 sm:grid-cols-[minmax(0,1fr)_9rem] lg:grid-cols-[minmax(0,1fr)_5.5rem] xl:grid-cols-[minmax(0,1fr)_8rem]"
        data-reveal
      >
        <div className="grid gap-2">
          <CategoryBadge slug={post.section} className="justify-self-start" />
          <Headline post={post} as={headingLevel} className="text-h4" />
          <ArticleMeta post={post} />
        </div>
        <Media ratio="aspect-[4/3]" radius="rounded-control" className="shadow-md transition-transform duration-450 ease-out group-hover:-rotate-2 group-hover:scale-[1.04]">
          <Cover src={post.image} srcSet={post.imageSet} sizes="160px" zoom={false} />
        </Media>
      </article>
    );
  }

  if (variant === "compact") {
    return (
      <article className="group relative grid grid-cols-[2.5rem_minmax(0,1fr)] gap-3" data-reveal>
        <span
          aria-hidden="true"
          className="font-display text-h2 leading-none font-semibold text-accent transition-transform duration-250 ease-out group-hover:-translate-y-0.5 group-hover:scale-110"
        >
          {String(index ?? 1).padStart(2, "0")}
        </span>
        <div className="grid gap-1.5 transition-transform duration-250 ease-out group-hover:translate-x-1">
          <Headline post={post} as={headingLevel} className="text-h4" />
          <ArticleMeta post={post} />
        </div>
      </article>
    );
  }

  if (variant === "minimal") {
    return (
      <article className="group relative grid gap-1.5 border-l-2 border-transparent pl-3 transition-colors duration-250 hover:border-accent" data-reveal>
        <Headline post={post} as={headingLevel} className="text-h4" />
        <ArticleMeta post={post} />
      </article>
    );
  }

  return (
    <article className="group relative h-full" data-reveal data-tilt="4">
      <div className="tilt card card-hover spotlight flex h-full flex-col overflow-hidden">
        <Media ratio="aspect-[16/9]" radius="rounded-none">
          <Cover src={post.image} srcSet={post.imageSet} priority={priority} sizes={sizes ?? "(min-width: 1280px) 400px, (min-width: 640px) 50vw, 100vw"} />
        </Media>
        <div className="flex flex-1 flex-col gap-3 p-5 md:p-6">
          <div className="relative z-10 flex flex-wrap gap-2">
            <CategoryBadge slug={post.section} linked />
            <LevelBadge level={post.level} />
          </div>
          <Headline post={post} as={headingLevel} className="text-h3" />
          {excerpt && post.deck && <p className="line-clamp-3 text-small text-fg-muted">{post.deck}</p>}
          <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-4">
            <ArticleMeta post={post} />
            <span
              aria-hidden="true"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-border text-fg-muted transition-all duration-250 ease-out group-hover:-rotate-45 group-hover:border-accent group-hover:bg-accent group-hover:text-accent-fg"
            >
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

import { categoryBySlug } from "@/lib/site";
import type { PostMeta } from "@/lib/format";

/**
 * Post image: the real screenshot when the post has one, otherwise a designed cover:
 * a paper or coffee ground, a mono label, the title in light serif and one accent.
 */
export function Thumb({ post, size = "card", priority = false }: { post: PostMeta; size?: "card" | "large" | "small"; priority?: boolean }) {
  if (post.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={post.image} alt={post.imageAlt ?? ""} loading={priority ? "eager" : "lazy"} className="h-full w-full object-cover" />
    );
  }
  const cat = categoryBySlug(post.section);
  const dark = post.section === "news" || post.section === "deep-dives";
  const accent = post.level === "beginner" ? "bg-lime" : post.level === "advanced" ? "bg-orange" : "bg-peach";
  return (
    <div aria-hidden="true" className={`flex h-full w-full flex-col justify-between p-5 ${dark ? "bg-coffee text-white" : "bg-paper text-ink"}`}>
      <div className="flex items-center justify-between">
        <span className="text-label-sm font-semibold uppercase tracking-[0.06em] opacity-80">{size === "small" ? cat?.label : `FossNoobs · ${cat?.label}`}</span>
        <span className={`h-3 w-3 ${accent}`} />
      </div>
      {size !== "small" && <span className={`heading ${size === "large" ? "text-h2 md:text-[2.25rem] md:leading-[1.2]" : "text-[1.125rem] leading-[1.3]"} line-clamp-3`}>
        {post.title}
      </span>}
    </div>
  );
}

import type { PostMeta } from "@/lib/format";

/**
 * Post image: the post's cover when it has one, otherwise its section's abstract art.
 * Both are decorative (empty alt): the title is always shown next to them.
 */
export function Thumb({ post, size = "card", priority = false }: { post: PostMeta; size?: "card" | "large" | "small"; priority?: boolean }) {
  if (post.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={post.image} alt="" loading={priority ? "eager" : "lazy"} className="h-full w-full object-cover" />
    );
  }
  // No cover yet: use the section's abstract art (public/images/sections, scripts/render-section-art.mjs).
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/images/sections/${post.section}.jpg`} alt="" loading={priority ? "eager" : "lazy"} className="h-full w-full object-cover" />
  );
}
